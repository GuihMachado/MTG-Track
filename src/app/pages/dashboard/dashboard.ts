import { Component, OnInit, computed, effect, inject, signal, untracked, PLATFORM_ID, DestroyRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { MatchCardComponent } from '../../shared/match-card/match-card.component';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIconImports } from '@spartan-ng/helm/icon';
import {
  lucideChartColumn,
  lucideCrown,
  lucideLibraryBig,
  lucidePlay,
  lucidePrinter,
  lucideScrollText,
} from '@ng-icons/lucide';
import { ManaSymbolPipe } from '../../shared/pipes/mana-symbol-pipe';
import { NotificationService } from '../../shared/notification/notification.service';
import { MatchService } from '../../services/match-service';
import { PlaygroupService } from '../../shared/playgroup/playgroup.service';
import { MatchDto, RecentDeck, UserStats } from '../../models/match.models';
import { colorsToManaSymbols, commanderArtUrl, manaRgbVar } from '../../shared/match-utils';
import { commanderRecord, deckRecord, winStreak } from '../../shared/match-status';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { FinishQueue } from '../match/finish-queue';
import { MontarMesaFlag } from '../new-match/montar-mesa.flag';
import { PainelPartidasFlag } from '../../shared/painel-partidas.flag';
import { rememberOpenTable } from '../../shared/resume-match';
import { scoreLine } from '../../shared/plural';
import {
  OpenTableCard,
  clearLocalTable,
  commanderLine,
  localOpenTable,
  moreAriaLabel,
  moreLabel,
  openTables,
  playersLabel,
  resumeLabel,
  shortCommander,
  supportLine,
  unlistedOutcome,
  type UnlistedOutcome,
} from './open-tables';

/** Segmentos do medidor de sequência — 4 vitórias enchem a barra. */
const STREAK_SLOTS = [0, 1, 2, 3];

@Component({
  selector: 'app-dashboard',
  imports: [
    HlmSkeletonImports,
    MatchCardComponent,
    RouterLink,
    NgIcon,
    HlmIconImports,
    ManaSymbolPipe
  ],
  providers: [
    provideIcons({
      lucideChartColumn,
      lucideCrown,
      lucideLibraryBig,
      lucidePlay,
      lucidePrinter,
      lucideScrollText,
    }),
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private matchService = inject(MatchService);
  private notify = inject(NotificationService);
  private playgroups = inject(PlaygroupService);
  private finishQueue = inject(FinishQueue);
  private destroyRef = inject(DestroyRef);
  /** Chave da Onda 4: cartão da mesa aberta no topo. */
  protected montar = inject(MontarMesaFlag);
  /** Chave do pacote Painel, Partidas e Coleção (`?painel=`). */
  protected painel = inject(PainelPartidasFlag);
  private router = inject(Router);

  /** A mesa aberta guardada neste celular: o cartão aparece sem esperar o servidor. */
  private localTable = signal<OpenTableCard | null>(null);
  /**
   * Mesas abertas do servidor (`?result=open`); `null` até chegar (ou sem
   * rede), e aí vale só a mesa do celular.
   */
  private serverMatches = signal<MatchDto[] | null>(null);
  /** Relógio do "há N min": anda de minuto em minuto. */
  private now = signal(Date.now());

  protected openView = computed(() =>
    openTables(this.serverMatches(), this.pendingFinish()?.matchId ?? null, this.localTable()),
  );

  /** O cartão "Mesa aberta", só com a chave ligada. */
  protected openCard = computed(() => (this.montar.ligada() ? this.openView().card : null));
  /**
   * Enquanto a lista do servidor não chega, ainda não se sabe
   * se há "Mesa aberta" acima do deck da vez. O painel fica só no esqueleto do
   * herói, e cartão, deck, números e lista entram juntos — sem o cartão chegar
   * depois e empurrar a tela 230 px (R1). A mesa deste celular já se sabe no
   * primeiro quadro, e aí não há o que esperar.
   */
  protected holdForTables = computed(() => this.loadingMatches() && !this.openCard());
  protected openOthers = computed(() => this.openView().others);
  protected openSupport = computed(() => {
    const card = this.openCard();
    return card ? supportLine(card, this.now()) : '';
  });
  protected readonly commanderLine = commanderLine;
  protected readonly resumeLabel = resumeLabel;
  protected readonly moreLabel = moreLabel;
  protected readonly moreAriaLabel = moreAriaLabel;
  protected readonly shortCommander = shortCommander;
  protected readonly artOf = commanderArtUrl;

  /** Encerramento guardado sem rede: aparece como "Enviando" até sair. */
  protected pendingFinish = computed(() => {
    const item = this.finishQueue.pendingOf(this.currentUserId());
    return item ? { matchId: item.matchId, title: item.winnerName ? `Vitória de ${item.winnerName}` : null } : null;
  });

  /** A linha "Enviando" só aparece para vitória: partida sem vencedor é descartada e não vira cartão. */
  protected pendingRow = computed(() => {
    const pending = this.pendingFinish();
    return pending?.title ? { matchId: pending.matchId, title: pending.title } : null;
  });

  constructor() {
    // O envio saiu (ou outro celular chegou antes): a lista relê do servidor.
    this.finishQueue.settled.pipe(takeUntilDestroyed()).subscribe(() => this.loadData());

    // Trocar de playgroup sem sair da Home: a tela fica, os dados são relidos
    // do ativo novo (a primeira leitura é a do ngOnInit).
    let seen: string | null | undefined;
    effect(() => {
      const id = this.playgroups.activeId();
      if (seen !== undefined && id !== seen && id) untracked(() => this.loadData());
      seen = id;
    });
  }

  protected readonly streakSlots = STREAK_SLOTS;
  protected readonly scoreLine = scoreLine;

  /**
   * Chave ligada e nenhuma partida encerrada no placar: as métricas mostram
   * "—" e "Termine uma partida para ver" no lugar de 0% e 0 (#36).
   */
  protected noClosedMatch = computed(() => {
    const stats = this.stats();
    return this.painel.ligada() && !this.loadingStats() && !!stats && stats.wins + stats.losses === 0;
  });

  /**
   * Coluna da direita no desktop: o resto do app a um clique, sem dado próprio
   * (cada tela carrega o seu ao abrir). No celular ela não existe — o menu
   * da folha já é esse atalho.
   */
  protected readonly shortcuts = [
    { route: '/ranking', icon: 'lucideCrown', label: 'Ranking', hint: 'Vitórias da mesa' },
    { route: '/estatisticas', icon: 'lucideChartColumn', label: 'Estatísticas', hint: 'Winrate por deck' },
    { route: '/colecao', icon: 'lucideLibraryBig', label: 'Coleção', hint: 'Cartas, edições e decks' },
    { route: '/proxies', icon: 'lucidePrinter', label: 'Proxies', hint: 'Montar a folha de impressão' },
    { route: '/rules', icon: 'lucideScrollText', label: 'Regras da Casa', hint: 'O que vale na mesa' },
  ];

  protected currentUserId = signal(0);
  protected stats = signal<UserStats | null>(null);
  protected decks = signal<RecentDeck[]>([]);
  /**
   * As seis mais recentes: a lista mostra cinco, e a do encerramento pendente
   * sai antes do corte. O Painel não baixa mais o histórico inteiro (#29).
   */
  private recentMatches = signal<MatchDto[]>([]);
  /** Todas as partidas do deck da vez (`?deck=` ou `?commander=`): o placar dele. `null` sem resposta. */
  private heroMatches = signal<MatchDto[] | null>(null);
  /**
   * Com a chave, o placar do Deck da vez conta pelo deck (H.3.3): o uuid dele,
   * `null` quando a partida mais recente não tem vínculo com deck (sem placar).
   * `undefined`: pelo comandante, como antes (chave desligada ou API velha).
   */
  private heroDeckId = signal<string | null | undefined>(undefined);
  /** Número do pedido mais novo do placar do deck: resposta atrasada é ignorada. */
  private heroRequest = 0;
  /** Vitórias seguidas; `null` até se saber. */
  protected streak = signal<number | null>(null);
  protected loadingStats = signal(true);
  protected loadingDecks = signal(true);
  private loadingOpen = signal(true);
  private loadingRecent = signal(true);
  private loadingHero = signal(true);
  protected loadingMatches = computed(() => this.loadingOpen() || this.loadingRecent());
  /** O herói espera o placar do deck: a linha não chega depois, sozinha. */
  protected loadingHeroBlock = computed(() => this.loadingDecks() || this.loadingHero());
  private artFailed = signal(false);

  /** As cinco últimas, que é o que a lista da home mostra. */
  protected matches = computed(() => {
    const pendingId = this.pendingFinish()?.matchId;
    return this.recentMatches().filter(m => m.id !== pendingId).slice(0, 5);
  });

  /** O deck da vez: o mais recente. É a manchete da tela. */
  protected hero = computed(() => this.decks()[0] ?? null);

  protected heroArt = computed(() => {
    const deck = this.hero();
    if (!deck || this.artFailed()) return null;
    return deck.imageCard ?? commanderArtUrl(deck.commander);
  });

  /** Canais RGB da identidade do deck — usados no brilho e no trilho. */
  protected heroRgb = computed(() => manaRgbVar(this.hero()?.colors));

  protected heroSymbols = computed(() => colorsToManaSymbols(this.hero()?.colors));

  /**
   * Vitórias e derrotas com o deck da vez. A API só devolve o placar geral do
   * jogador, então o recorte sai das partidas desse comandante.
   */
  protected heroRecord = computed(() => {
    const commander = this.hero()?.commander;
    const matches = this.heroMatches();
    const deckId = this.heroDeckId();
    if (!commander || !matches || deckId === null) return null;

    if (deckId !== undefined) return deckRecord(matches, this.currentUserId(), deckId);
    return commanderRecord(matches, this.currentUserId(), commander);
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.currentUserId.set(Number(localStorage.getItem('user-id')) || 0);
    // Antes do primeiro quadro: o cartão da mesa do celular nasce com a tela.
    this.localTable.set(localOpenTable(localStorage));
    const clock = setInterval(() => this.now.set(Date.now()), 60_000);
    this.destroyRef.onDestroy(() => clearInterval(clock));
    this.loadData();
  }

  /** Voltar à mesa: a partida vira a mesa deste celular e a mesa abre (sem rede também). */
  protected resumeOpen(card: OpenTableCard): void {
    rememberOpenTable(card.matchId, card.startedAt);
    this.router.navigate(['/match']);
  }

  /** Toque fora do botão: o detalhe da partida, como na linha da lista. */
  protected openDetail(card: OpenTableCard): void {
    this.router.navigate(['/matchs', card.matchId]);
  }

  /**
   * A mesa deste celular ficou fora da lista: pergunta pela partida antes de
   * apagar; a regra está em `unlistedOutcome`.
   */
  private settleLocalTable(): void {
    const unlisted = this.openView().unlistedLocal;
    if (!unlisted || !this.montar.ligada()) return;
    this.matchService.getMatchById(unlisted.matchId).subscribe({
      next: match => this.applyOutcome(unlistedOutcome({ match }), unlisted),
      error: (error: unknown) => this.applyOutcome(unlistedOutcome({ error }), unlisted),
    });
  }

  private applyOutcome(outcome: UnlistedOutcome, table: OpenTableCard): void {
    if (outcome === 'manter') return;
    this.dropLocalTable();
    if (outcome === 'apagar-e-avisar') {
      this.notify.info(`A mesa de ${playersLabel(table.seats.length)} foi encerrada em outro celular.`, {
        id: 'mesa-encerrada-fora',
      });
    }
  }

  private dropLocalTable(): void {
    clearLocalTable(localStorage);
    this.localTable.set(null);
  }

  protected onArtError(): void {
    this.artFailed.set(true);
  }

  protected loadData(): void {
    const userId = this.currentUserId();

    this.matchService.getUserStats(userId).subscribe({
      next: (stats) => {
        this.stats.set(stats);
        this.loadingStats.set(false);
      },
      error: (error) => {
        this.notify.apiError(error, { fallback: 'Não foi possível carregar as estatísticas.' });
        this.loadingStats.set(false);
      }
    });

    this.matchService.getRecentDecks(userId, 5).subscribe({
      next: (decks) => {
        this.artFailed.set(false);
        this.decks.set(decks);
        this.loadingDecks.set(false);
        this.loadHeroRecord(userId, decks[0]);
      },
      error: () => {
        this.loadingDecks.set(false);
        this.loadingHero.set(false);
      }
    });

    // Duas chamadas no lugar do histórico inteiro: as mesas abertas (cartão e
    // "Mais N") e as seis mais recentes (a lista e a sequência).
    this.matchService.getMatchesByUser(userId, { result: 'open', limit: 50 }).subscribe({
      next: (open) => {
        this.serverMatches.set(open);
        this.loadingOpen.set(false);
        this.settleLocalTable();
      },
      error: () => {
        this.loadingOpen.set(false);
      }
    });

    this.matchService.getMatchesByUser(userId, { limit: 6 }).subscribe({
      next: (recent) => {
        this.recentMatches.set(recent);
        this.loadingRecent.set(false);
        this.resolveStreak(userId, recent);
      },
      error: () => {
        this.loadingRecent.set(false);
        this.streak.set(0);
      }
    });
  }

  private loadHeroRecord(userId: number, deck: RecentDeck | undefined): void {
    // Com a chave, pelo deck (H.3.3); sem o campo na resposta (API velha) ou
    // sem a chave, pelo comandante.
    const deckId = this.painel.ligada() ? deck?.deckId : undefined;
    // Releitura (troca de playgroup, encerramento na fila): a lista do deck
    // anterior sai na hora, e só a resposta do pedido mais novo vale.
    const request = ++this.heroRequest;
    this.heroDeckId.set(deckId);
    this.heroMatches.set(null);
    if (!deck?.commander || deckId === null) {
      this.heroMatches.set([]);
      this.loadingHero.set(false);
      return;
    }
    const query = deckId !== undefined ? { deck: deckId } : { commander: deck.commander };
    this.matchService.getMatchesByUser(userId, query).subscribe({
      next: (matches) => {
        if (request !== this.heroRequest) return;
        this.heroMatches.set(matches);
        this.loadingHero.set(false);
      },
      error: () => {
        if (request !== this.heroRequest) return;
        this.heroMatches.set(null);
        this.loadingHero.set(false);
      }
    });
  }

  /**
   * A sequência sai das recentes quando há uma derrota entre elas (ou quando
   * elas são o histórico todo). Seis sem derrota: junta a última derrota e as
   * vitórias (até 50, o teto da API) e conta de novo — a conta vale mesmo se a
   * API ignorar o filtro, porque `winStreak` para na primeira derrota que vê.
   */
  private resolveStreak(userId: number, recent: MatchDto[]): void {
    const settled = recent.length < 6 || recent.some(m => m.winner && m.winner.id !== userId);
    if (settled) {
      this.streak.set(winStreak(recent, userId));
      return;
    }
    forkJoin([
      this.matchService.getMatchesByUser(userId, { result: 'losses', limit: 1 }),
      this.matchService.getMatchesByUser(userId, { result: 'wins', limit: 50 }),
    ]).subscribe({
      next: ([losses, wins]) => {
        const byId = new Map([...losses, ...wins].map(m => [m.id, m]));
        this.streak.set(winStreak([...byId.values()].sort((a, b) => b.id - a.id), userId));
      },
      error: () => this.streak.set(winStreak(recent, userId)),
    });
  }
}
