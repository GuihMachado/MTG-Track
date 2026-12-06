import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { PlaygroupApiService } from '../../services/playgroup-api.service';
import { PlaygroupSummary } from '../../models/playgroup.models';
import { NotificationService } from '../notification/notification.service';
import { HttpErrorResponse } from '@angular/common/http';
import { PendingInvite, canSwitch, chooseActive, joinOutcome, parsePendingInvite } from './playgroup-choice';

/** Playgroup ativo neste aparelho (decisão cabecalho-x-playgroup-id). */
export const PLAYGROUP_KEY = 'playgroup-id';
/** Espera entre as novas tentativas de `GET /playgroups` depois de uma falha passageira. */
export const RETRY_DELAYS_MS = [2000, 5000, 10000, 20000, 30000, 30000];
export const PENDING_INVITE_KEY = 'pending-invite';

/** Texto do FX-005, o mesmo na página do convite e no fim do cadastro. */
export const INVALID_INVITE = {
  title: 'Este convite não vale mais',
  description: 'Peça um link novo a quem te convidou.',
};

/**
 * Dono do playgroup ativo no front: a lista da conta, qual está ativo e se a
 * API está com a chave ligada. Zoneless: tudo em signal.
 *
 * Com `enforced: false` nada da feature aparece — sem seletor, sem estado
 * vazio, e o interceptor não manda o cabeçalho.
 */
@Injectable({ providedIn: 'root' })
export class PlaygroupService {
  private platformId = inject(PLATFORM_ID);
  private api = inject(PlaygroupApiService);
  private router = inject(Router);
  private notify = inject(NotificationService);

  /** null = ainda não sabemos (lista não voltou). */
  readonly enforced = signal<boolean | null>(null);
  readonly list = signal<PlaygroupSummary[]>([]);
  readonly activeId = signal<string | null>(this.stored());
  readonly active = computed(() => this.list().find(p => p.id === this.activeId()) ?? null);
  /** A feature está valendo e a conta não tem playgroup: telas de jogo mostram o vazio. */
  readonly empty = computed(() => this.enforced() === true && this.list().length === 0);

  /** Pedido de abrir a folha de criar playgroup (atendido pelo shell, sob demanda). */
  readonly createRequests = signal(0);
  /** Pedido de abrir a folha de colar o link do convite. */
  readonly pasteInviteRequests = signal(0);

  private loading: Promise<boolean> | null = null;

  /**
   * Carrega a lista e escolhe o ativo. Chamado quando o app abre logado e no
   * login; as guardas das telas de jogo esperam por ele (`ready`).
   * Resolve `true` quando a API respondeu (a lista, ou o 404 de API antiga) e
   * `false` numa falha passageira.
   */
  load(): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId) || !localStorage.getItem('auth-token')) {
      return Promise.resolve(false);
    }
    this.loading = firstValueFrom(this.api.list())
      .then(({ enforced, playgroups }) => {
        const recovered = this.failures > 0;
        this.failures = 0;
        this.resetLostWhileDown();
        this.enforced.set(enforced);
        this.list.set(enforced ? playgroups : []);
        this.setActive(enforced ? chooseActive(this.stored(), playgroups) : null);
        // Voltou depois de uma falha e a conta não tem playgroup: as guardas
        // das telas de jogo rodam de novo e mostram o vazio.
        if (recovered && this.empty()) this.router.navigateByUrl('/dashboard', { onSameUrlNavigation: 'reload' });
        return true;
      })
      .catch((error: unknown) => {
        // API antiga, sem a rota: a feature não existe, segue como hoje.
        if (error instanceof HttpErrorResponse && error.status === 404) {
          this.enforced.set(false);
          this.list.set([]);
          return true;
        }
        // Falha passageira (cold start, 5xx, rede): só uma resposta da lista
        // decide `enforced`. O ativo guardado continua indo no cabeçalho e a
        // lista é pedida de novo, com espera crescente.
        this.scheduleRetry();
        return false;
      });
    return this.loading;
  }

  /** Falhas seguidas de `GET /playgroups`; zera na primeira resposta. */
  private failures = 0;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;

  private scheduleRetry(): void {
    if (this.retryTimer || this.failures >= RETRY_DELAYS_MS.length) return;
    const delay = RETRY_DELAYS_MS[this.failures++];
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      void this.load();
    }, delay);
  }

  /** Espera a primeira carga — as guardas das telas de jogo dependem dela. */
  ready(): Promise<boolean> {
    return this.loading ?? this.load();
  }

  /** Valor do X-Playgroup-Id, ou null quando não se manda. */
  headerValue(): string | null {
    if (this.enforced() === false) return null;
    return this.activeId();
  }

  /**
   * Troca o ativo e leva à Home dele (decisão troca-leva-a-home). Recusada com
   * aviso se há partida aberta neste aparelho (EC-003). Devolve se trocou.
   */
  select(id: string): boolean {
    if (!canSwitch(this.activeId(), id, this.matchInProgress())) {
      this.notify.warning('Partida em andamento', {
        description: 'Encerre a partida para trocar de playgroup.',
      });
      return false;
    }
    if (id !== this.activeId()) this.setActive(id);
    this.router.navigateByUrl('/dashboard', { onSameUrlNavigation: 'reload' });
    return true;
  }

  /** Playgroup novo (criado ou aceito pelo convite): entra na lista e fica ativo. */
  async adopt(id: string): Promise<void> {
    await this.load();
    this.setActive(this.list().some(p => p.id === id) ? id : chooseActive(this.stored(), this.list()));
  }

  /**
   * A API disse que a conta não é mais membro do playgroup ativo (removida,
   * ou o playgroup foi apagado): avisa, recarrega a lista e cai em outro
   * playgroup ou no vazio. Não derruba a sessão.
   */
  lostAccess(refusedId: string | null = this.activeId()): Promise<void> {
    // Várias chamadas da mesma tela recusam juntas: um aviso só.
    this.losing ??= this.handleLostAccess(refusedId).finally(() => (this.losing = null));
    return this.losing;
  }

  private losing: Promise<void> | null = null;
  /**
   * Com a lista fora do ar: os ids já avisados (um aviso por playgroup
   * perdido, decisão B9) e se já navegou (uma vez só, RV2.3).
   */
  private warnedWhileDown = new Set<string | null>();
  private navigatedWhileDown = false;

  private resetLostWhileDown(): void {
    this.warnedWhileDown.clear();
    this.navigatedWhileDown = false;
  }

  private async handleLostAccess(refusedId: string | null): Promise<void> {
    const lostName = this.list().find(p => p.id === refusedId)?.name;
    const answered = await this.load();
    if (!answered) {
      // Lista fora do ar (RV2.3): o id que a API acabou de recusar sai do
      // cabeçalho, senão cada tela leva 403 de novo e o aviso vira laço.
      // Avisa e navega uma vez só até a lista responder.
      // Se a recusa foi de outro playgroup (gestão, pelo id do caminho), o
      // ativo continua valendo e fica (RV3.1).
      const remaining = this.list().filter(p => p.id !== refusedId);
      this.list.set(remaining);
      if (refusedId === this.activeId()) this.setActive(chooseActive(null, remaining));
      if (this.warnedWhileDown.has(refusedId)) return;
      this.warnedWhileDown.add(refusedId);
    }
    const next = this.active();
    this.notify.warning(
      lostName ? `Você não faz mais parte de ${lostName}` : 'Você não faz mais parte deste playgroup',
      {
        description: next
          ? `Agora você está em ${next.name}.`
          : answered
            ? 'Crie um playgroup ou entre por um convite.'
            : 'Não deu para carregar a sua lista agora; tentamos de novo em instantes.',
      },
    );
    if (!answered) {
      if (this.navigatedWhileDown) return;
      this.navigatedWhileDown = true;
    }
    this.router.navigateByUrl('/dashboard', { onSameUrlNavigation: 'reload' });
  }

  /**
   * Saiu (ou apagou) o playgroup ativo: recarrega a lista e cai em outro
   * playgroup ou no estado vazio, na Home (EC-010).
   */
  async leftActive(): Promise<void> {
    await this.load();
    this.router.navigateByUrl('/dashboard', { onSameUrlNavigation: 'reload' });
  }

  requestCreate(): void {
    this.createRequests.update(n => n + 1);
  }

  requestPasteInvite(): void {
    this.pasteInviteRequests.update(n => n + 1);
  }

  /** Convite guardado para depois do login ou do cadastro. */
  pendingInvite(): PendingInvite | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    return parsePendingInvite(localStorage.getItem(PENDING_INVITE_KEY));
  }

  setPendingInvite(token: string, accepted: boolean): void {
    if (!isPlatformBrowser(this.platformId)) return;
    localStorage.setItem(PENDING_INVITE_KEY, JSON.stringify({ token, accepted }));
  }

  clearPendingInvite(): void {
    if (isPlatformBrowser(this.platformId)) localStorage.removeItem(PENDING_INVITE_KEY);
  }

  /**
   * Aceita o convite e aplica as regras de entrada (EC-001, EC-002), com o
   * aviso de cada caso. Devolve 'invalid' quando o convite não vale mais
   * (FX-005); outras falhas sobem para quem chamou.
   */
  async join(token: string): Promise<'joined' | 'already' | 'kept-match' | 'invalid'> {
    let accepted;
    try {
      accepted = await firstValueFrom(this.api.acceptInvite(token));
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 404) return 'invalid';
      throw error;
    }
    const { playgroup, alreadyMember } = accepted;
    const outcome = joinOutcome(alreadyMember, this.matchInProgress());
    if (outcome === 'kept-match') {
      // A partida aberta pertence ao playgroup atual: o novo entra na lista,
      // mas o ativo não muda (load mantém o guardado).
      await this.load();
      this.notify.success(`Você entrou em ${playgroup.name}`, {
        description: 'Ele fica no seletor; troque quando a partida acabar.',
      });
    } else {
      await this.adopt(playgroup.id);
      if (outcome === 'already') {
        this.notify.info(`Você já faz parte de ${playgroup.name}`, { description: 'Agora ele é o seu playgroup ativo.' });
      } else {
        this.notify.success(`Você entrou em ${playgroup.name}`, { description: 'Bom jogo!' });
      }
    }
    return outcome;
  }

  /** Logout / sessão expirada. */
  clear(): void {
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = null;
    this.failures = 0;
    this.resetLostWhileDown();
    this.enforced.set(null);
    this.list.set([]);
    this.activeId.set(null);
    this.loading = null;
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(PLAYGROUP_KEY);
      localStorage.removeItem(PENDING_INVITE_KEY);
    }
  }

  matchInProgress(): boolean {
    return isPlatformBrowser(this.platformId) && !!localStorage.getItem('matchId');
  }

  private setActive(id: string | null): void {
    this.activeId.set(id);
    if (!isPlatformBrowser(this.platformId)) return;
    if (id) localStorage.setItem(PLAYGROUP_KEY, id);
    else localStorage.removeItem(PLAYGROUP_KEY);
  }

  private stored(): string | null {
    return isPlatformBrowser(this.platformId) ? localStorage.getItem(PLAYGROUP_KEY) : null;
  }
}
