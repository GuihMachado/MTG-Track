import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, tap, throwError } from 'rxjs';
import { markSessionExpired } from '../shared/http/session-expired';
import { NotificationService } from '../shared/notification/notification.service';
import { SessionService } from '../shared/session/session.service';
import { PlaygroupService } from '../shared/playgroup/playgroup.service';
import { environment } from '../../environments/environment';

/**
 * Qual playgroup a API recusou: nas rotas `/playgroups/:id` ela confere o id
 * do caminho; nas de jogo, o do cabeçalho (RV3.1).
 */
export function refusedPlaygroupId(url: string, headerId: string | null): string | null {
  const path = url.startsWith(environment.apiUrl) ? url.slice(environment.apiUrl.length) : url;
  const match = /^\/playgroups\/([^/?#]+)/.exec(path);
  return match ? decodeURIComponent(match[1]) : headerId;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Só a nossa API leva o token; chamadas externas (ex.: Scryfall) passam
  // limpas — anexar o Bearer nelas vazaria o JWT para terceiros.
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const router = inject(Router);
  const notify = inject(NotificationService);
  const session = inject(SessionService);
  const playgroups = inject(PlaygroupService);
  const token = localStorage.getItem('auth-token');

  // Requisição que já traz o próprio Bearer (o token curto de criar PIN) segue
  // com ele: trocar pelo da sessão mandaria a credencial errada. O playgroup
  // ativo vai no mesmo clone, só quando a API está com a chave ligada (ou
  // ainda não respondeu e há um ativo guardado de antes).
  const headers: Record<string, string> = {};
  if (token && !req.headers.has('Authorization')) headers['Authorization'] = `Bearer ${token}`;
  const playgroupId = token ? playgroups.headerValue() : null;
  if (playgroupId && !req.headers.has('X-Playgroup-Id')) headers['X-Playgroup-Id'] = playgroupId;
  const request = Object.keys(headers).length > 0 ? req.clone({ setHeaders: headers }) : req;

  return next(request).pipe(
    tap(event => {
      // Sessão deslizante: com o token de mais de um dia, a API devolve um
      // substituto de 30 dias neste cabeçalho. Trocar aqui é o que mantém o
      // PWA logado enquanto for usado pelo menos uma vez por mês.
      if (!token || !(event instanceof HttpResponse)) return;
      const renewed = event.headers.get('X-Session-Token');
      if (renewed && localStorage.getItem('auth-token') === token) {
        localStorage.setItem('auth-token', renewed);
      }
    }),
    catchError((error: unknown) => {
      // 401 mesmo tendo mandado token = token expirado ou inválido: derruba a sessão.
      if (token && error instanceof HttpErrorResponse && error.status === 401 && session.expireKeepingTable()) {
        // Mesa aberta: a conta sai, a mesa e o encerramento na fila ficam. Na
        // mesa, a pessoa continua vendo os números até tocar em Entrar.
        markSessionExpired(error);
        notify.warning('Sua sessão expirou. A mesa está guardada neste celular. Entre de novo para salvar a partida.', {
          id: 'sessao-expirada',
          duration: Infinity,
          action: { label: 'Entrar', onClick: () => router.navigate(['/']) },
        });
        if (!router.url.startsWith('/match')) router.navigate(['/']);
      } else if (token && error instanceof HttpErrorResponse && error.status === 401) {
        // Mesma limpeza do logout: a lista de chaves vive no SessionService.
        session.clear();

        markSessionExpired(error);

        // A API diz se o token expirou ou é inválido; a mensagem dela é mais precisa.
        notify.warning(notify.messageFrom(error, 'Sua sessão expirou. Faça login novamente.'));
        router.navigate(['/']);
      }

      // Playgroup: removido (ou playgroup apagado) e conta sem playgroup. Não
      // derruba a sessão — recarrega a lista e cai em outro playgroup ou no
      // vazio. A marca diz ao componente que o aviso já foi dado.
      if (token && error instanceof HttpErrorResponse) {
        const code = (error.error as { code?: string } | null)?.code;
        if (error.status === 403 && code === 'not-a-member') {
          markSessionExpired(error);
          void playgroups.lostAccess(refusedPlaygroupId(request.url, request.headers.get('X-Playgroup-Id')));
        } else if (error.status === 409 && code === 'no-playgroup') {
          markSessionExpired(error);
          // Só navega quando a lista voltou dizendo que a feature vale: com a
          // API fora, navegar de novo daria outro 409 e um laço.
          void playgroups.load().then(() => {
            if (playgroups.enforced() === true) router.navigateByUrl('/dashboard', { onSameUrlNavigation: 'reload' });
          });
        }
      }

      return throwError(() => error);
    })
  );
};
