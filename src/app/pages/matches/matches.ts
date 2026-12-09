import { Component, Injector, OnInit, afterNextRender, computed, effect, inject, signal, untracked, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, NavigationEnd, NavigationStart, Router, RouterLink, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { lucideSwords, lucideX } from '@ng-icons/lucide';
import { NotificationService } from '../../shared/notification/notification.service';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { MatchHistoryQuery, MatchService } from '../../services/match-service';
import { MatchDto, UserStats } from '../../models/match.models';
import { MatchCardComponent } from '../../shared/match-card/match-card.component';

type MatchFilter = 'all' | 'wins' | 'losses' | 'fun' | 'open';

/** Partidas por página: a API recebe uma a mais só para dizer se há mais. */
const PAGE_SIZE = 20;

@Component({
  selector: 'app-matches',
  standalone: true,
  imports: [
    RouterLink,
    NgIcon,
    HlmIcon,
    HlmSkeletonImports,
    HlmEmptyImports,
    HlmButtonImports,
    MatchCardComponent,
    RouterOutlet
  ],
  providers: [provideIcons({ lucideSwords, lucideX })],
  templateUrl: './matches.html',
  styleUrl: './matches.css'
})
export class Matches implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private matchService = inject(MatchService);
  private notify = inject(NotificationService);
  private injector = inject(Injector);
  protected readonly filters: { id: MatchFilter; label: string }[] = [
    { id: 'all', label: 'Todas' },
    { id: 'wins', label: 'Vitórias' },
    { id: 'losses', label: 'Derrotas' },
    { id: 'fun', label: '4Fun' },
    { id: 'open', label: 'Em andamento' },
  ];

  /**
   * As páginas já abertas do filtro atual: a lista vem em páginas de 20, com
   * os filtros aplicados pela API.
   */
  protected matches = signal<MatchDto[]>([]);
  /** Há partida depois da última mostrada (veio a 21ª). */
  protected hasMore = signal(false);
  protected loadingMore = signal(false);
  /** Resposta de um filtro que já não vale não entra na lista. */
  private pageRequest = 0;
  /** Posição da lista ao abrir o detalhe: no celular a lista some e a rolagem se perde. */
  private listScroll: number | null = null;
  /** Placar geral do jogador — a faixa no topo da tela. */
  protected stats = signal<UserStats | null>(null);
  protected loading = signal(true);
  protected currentUserId = signal(0);
  protected filter = signal<MatchFilter>('all');

  /**
   * A partida aberta na rota filha (/matchs/:id). No desktop ela acende na
   * lista e ocupa o painel; no celular, ter uma esconde a lista. O sinal de
   * navegação é só o gatilho — o id vem do snapshot do filho.
   */
  private navigated = toSignal(this.router.events.pipe(filter(e => e instanceof NavigationEnd)));
  protected selectedId = computed(() => {
    this.navigated();
    const id = this.route.firstChild?.snapshot.paramMap.get('id');
    return id ? Number(id) : null;
  });
  protected childActive = computed(() => this.selectedId() !== null);
  /** Recorte por deck, vindo de Estatísticas ("Ver as 18 partidas"). */
  protected commanderFilter = signal<string | null>(null);

  /** Grafia exibível do deck filtrado — sai da partida mais recente dele. */
  protected commanderLabel = computed(() => {
    const key = this.commanderFilter();
    if (!key) return null;

    // A API já devolveu só as partidas daquele comandante.
    for (const m of this.matches()) {
      const mine = m.playersConnection.find(p => p.user.id === this.currentUserId());
      if (mine) return mine.commander.trim();
    }
    return key;
  });

  /** Lista vazia de verdade (não só neste filtro): o convite para a primeira partida. */
  protected noHistory = computed(() =>
    this.matches().length === 0 && this.filter() === 'all' && !this.commanderFilter(),
  );

  /** "Essas são todas as partidas." só depois de a lista ter crescido. */
  protected listEnded = computed(() => !this.hasMore() && this.matches().length > PAGE_SIZE);

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;
    // Guarda a rolagem da lista antes de o detalhe abrir e devolve ao voltar.
    // Só no celular: no desktop a lista fica à vista ao lado do detalhe e
    // continua rolando, então não há posição a devolver.
    const celular = () => window.matchMedia('(max-width: 1023px)').matches;
    this.router.events.pipe(filter(e => e instanceof NavigationStart), takeUntilDestroyed()).subscribe(() => {
      if (!this.childActive() && celular()) this.listScroll = window.scrollY;
    });
    effect(() => {
      if (this.childActive()) return;
      const y = untracked(() => this.listScroll);
      if (y === null) return;
      this.listScroll = null;
      if (!celular()) return;
      afterNextRender(() => window.scrollTo(0, y), { injector: this.injector });
    });
  }

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.currentUserId.set(Number(localStorage.getItem('user-id')) || 0);
    this.route.queryParamMap.subscribe(params => {
      const commander = params.get('commander');
      if (this.loadedOnce && commander === this.commanderFilter()) return;
      this.commanderFilter.set(commander);
      this.loadFirstPage(true);
    });
    this.loadStats();
  }

  private loadedOnce = false;

  /** Chip de filtro: pede a primeira página do recorte novo à API. */
  protected setFilter(id: MatchFilter): void {
    if (this.filter() === id) return;
    this.filter.set(id);
    this.loadFirstPage(true);
  }

  protected showMore(): void {
    if (this.loadingMore() || !this.hasMore()) return;
    this.loadPage(this.matches().length, false, false);
  }

  /** Recomeça da primeira página; `skeleton` quando a lista atual é de outro filtro. */
  private loadFirstPage(skeleton: boolean): void {
    this.loadedOnce = true;
    this.loadPage(0, true, skeleton);
  }

  private pageQuery(offset: number): MatchHistoryQuery {
    const result = this.filter();
    const commander = this.commanderFilter();
    return {
      limit: PAGE_SIZE + 1,
      offset,
      ...(result !== 'all' ? { result } : {}),
      ...(commander ? { commander } : {}),
    };
  }

  private loadPage(offset: number, reset: boolean, skeleton: boolean): void {
    const request = reset ? ++this.pageRequest : this.pageRequest;
    if (skeleton) this.loading.set(true);
    if (!reset) this.loadingMore.set(true);
    this.matchService.getMatchesByUser(this.currentUserId(), this.pageQuery(offset)).subscribe({
      next: page => {
        if (request !== this.pageRequest) return;
        const shown = page.slice(0, PAGE_SIZE);
        if (reset) {
          this.matches.set(shown);
        } else {
          // Partida criada entre uma página e outra empurra o histórico: a
          // repetida não entra duas vezes.
          const seen = new Set(this.matches().map(m => m.id));
          this.matches.set([...this.matches(), ...shown.filter(m => !seen.has(m.id))]);
        }
        this.hasMore.set(page.length > PAGE_SIZE);
        this.loading.set(false);
        this.loadingMore.set(false);
      },
      error: error => {
        if (request !== this.pageRequest) return;
        this.notify.apiError(error, { fallback: 'Não foi possível carregar as partidas.' });
        this.loading.set(false);
        this.loadingMore.set(false);
      },
    });
  }

  protected clearCommander(): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: {} });
  }

  /** Falha em silêncio: a lista de partidas é o conteúdo, o placar é resumo. */
  private loadStats(): void {
    this.matchService.getUserStats(this.currentUserId()).subscribe({
      next: stats => this.stats.set(stats),
      error: () => undefined,
    });
  }

  /** Encerrar uma partida muda a lista e o placar. */
  protected onFinished(): void {
    this.loadFirstPage(false);
    this.loadStats();
  }
}
