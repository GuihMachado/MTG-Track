import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, tap, throwError } from 'rxjs';
import { markSessionExpired } from '../shared/http/session-expired';
import { NotificationService } from '../shared/notification/notification.service';
import { SessionService } from '../shared/session/session.service';
import { environment } from '../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Só a nossa API leva o token; chamadas externas (ex.: Scryfall) passam
  // limpas — anexar o Bearer nelas vazaria o JWT para terceiros.
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const router = inject(Router);
  const notify = inject(NotificationService);
  const session = inject(SessionService);
  const token = localStorage.getItem('auth-token');

  // Requisição que já traz o próprio Bearer (o token curto de criar PIN) segue
  // com ele: trocar pelo da sessão mandaria a credencial errada.
  const request = token && !req.headers.has('Authorization')
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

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
      if (token && error instanceof HttpErrorResponse && error.status === 401) {
        // Mesma limpeza do logout: a lista de chaves vive no SessionService.
        session.clear();

        markSessionExpired(error);

        // A API diz se o token expirou ou é inválido; a mensagem dela é mais precisa.
        notify.warning(notify.messageFrom(error, 'Sua sessão expirou. Faça login novamente.'));
        router.navigate(['/']);
      }

      return throwError(() => error);
    })
  );
};
