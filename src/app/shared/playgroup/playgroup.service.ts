import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { PlaygroupApiService } from '../../services/playgroup-api.service';
import { PlaygroupSummary } from '../../models/playgroup.models';
import { NotificationService } from '../notification/notification.service';
import { canSwitch, chooseActive } from './playgroup-choice';

/** Playgroup ativo neste aparelho (decisão cabecalho-x-playgroup-id). */
export const PLAYGROUP_KEY = 'playgroup-id';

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

  private loading: Promise<void> | null = null;

  /**
   * Carrega a lista e escolhe o ativo. Chamado quando o app abre logado e no
   * login; as guardas das telas de jogo esperam por ele (`ready`).
   */
  load(): Promise<void> {
    if (!isPlatformBrowser(this.platformId) || !localStorage.getItem('auth-token')) {
      return Promise.resolve();
    }
    this.loading = firstValueFrom(this.api.list())
      .then(({ enforced, playgroups }) => {
        this.enforced.set(enforced);
        this.list.set(enforced ? playgroups : []);
        this.setActive(enforced ? chooseActive(this.stored(), playgroups) : null);
      })
      .catch(() => {
        // Sem a lista (API fora, ou antiga sem a rota): segue como hoje.
        this.enforced.set(false);
        this.list.set([]);
      });
    return this.loading;
  }

  /** Espera a primeira carga — as guardas das telas de jogo dependem dela. */
  ready(): Promise<void> {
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
  lostAccess(): Promise<void> {
    // Várias chamadas da mesma tela recusam juntas: um aviso só.
    this.losing ??= this.handleLostAccess().finally(() => (this.losing = null));
    return this.losing;
  }

  private losing: Promise<void> | null = null;

  private async handleLostAccess(): Promise<void> {
    const lostName = this.active()?.name;
    await this.load();
    const next = this.active();
    this.notify.warning(
      lostName ? `Você não faz mais parte de ${lostName}` : 'Você não faz mais parte deste playgroup',
      { description: next ? `Agora você está em ${next.name}.` : 'Crie um playgroup ou entre por um convite.' },
    );
    this.router.navigateByUrl('/dashboard', { onSameUrlNavigation: 'reload' });
  }

  requestCreate(): void {
    this.createRequests.update(n => n + 1);
  }

  requestPasteInvite(): void {
    this.pasteInviteRequests.update(n => n + 1);
  }

  /** Logout / sessão expirada. */
  clear(): void {
    this.enforced.set(null);
    this.list.set([]);
    this.activeId.set(null);
    this.loading = null;
    if (isPlatformBrowser(this.platformId)) localStorage.removeItem(PLAYGROUP_KEY);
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
