import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { UserService } from '../../services/user-service';
import { BrnSelectImports } from '@spartan-ng/brain/select';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIconImports } from '@spartan-ng/helm/icon';
import { lucideCirclePlus, lucideDice5, lucidePlay, lucideTriangleAlert, lucideX } from '@ng-icons/lucide';
import { MatchService } from '../../services/match-service';
import { DeckService } from '../../services/deck-service';
import { Subject, catchError, forkJoin, of, takeUntil } from 'rxjs';
import { Router, RouterLink } from '@angular/router';
import { BackButton } from '../../shared/back-button/back-button';
import { NotificationService } from '../../shared/notification/notification.service';
import { AnalyticsService } from '../../shared/analytics/analytics.service';
import { CreateMatchPayload, MatchDto } from '../../models/match.models';
import { PlayerOption } from '../../models/user.models';
import { DeckOption, TableDecks } from '../../models/collection.models';
import { colorsRgb, preselectDeck } from '../../shared/deck-choice';
import { DeckSelect } from './deck-select/deck-select';
import { LendSheet } from './lend-sheet/lend-sheet';
import { QuickDeckSheet } from './quick-deck-sheet/quick-deck-sheet';
import { MontarMesaFlag } from './montar-mesa.flag';
import { isClosedTableError, OPEN_TABLE_KEYS, pendingOpenTable } from './pending-open-table';
import { LastTable, gapAnnouncement, gapText, lastTable, lastTableLabel } from './last-table';
import { issuesAnnouncement, seatIssues } from './seat-issues';
import { PlaygroupService } from '../../shared/playgroup/playgroup.service';

/** Id fixo: um novo aviso substitui o anterior em vez de empilhar. */
const FORM_WARNING = 'form-validation';

/** A mesa desenha de 2 a 6 assentos — o mesmo intervalo que a API aceita. */
const MIN_PLAYERS = 2;
const MAX_PLAYERS = 6;

/** Vidas iniciais oferecidas — as mesmas do submenu da rosca na mesa. */
const LIFE_PRESETS = [20, 30, 40, 50] as const;

/** Chave lida pela mesa ao montar os assentos de uma partida nova. */
const STARTING_LIFE_KEY = 'match-starting-life';

type FirstTurnMode = 'manual' | 'random';

/** Um assento: jogador e deck. `key` só dá identidade estável ao @for. */
interface Seat {
  key: number;
  userId: number | null;
  deckId: string | null;
}

/** Marca no assento: o que falta, embaixo do seletor que falta (chave montarMesa). */
export interface SeatMark {
  field: 'player' | 'deck';
  /** Linha visível: "Falta escolher o deck", "Bruno não está mais no Magicria". */
  text: string;
  /** O mesmo, dito com o número do assento, para o leitor de tela. */
  announce: string;
}

/** Cópia da montagem para o Desfazer da última mesa. */
interface Montagem {
  seats: Seat[];
  life: number;
  marks: Record<number, SeatMark>;
}

/** O aviso com Desfazer da última mesa fica 6 s na tela. */
const UNDO_MS = 6000;

/** A folha aberta sobre a mesa, e para qual assento. */
type SeatSheet = { kind: 'lend' | 'new'; seat: number } | null;

/**
 * Nova partida. Cada assento pede duas coisas: o jogador e um deck. O deck já
 * traz commander, arte e cores — o que antes era busca de commander e cinco
 * orbes a cada partida virou cadastro de uma vez só.
 *
 * O deck pode ser do próprio jogador ou emprestado de outra conta; quem joga é
 * o assento (vitória e estatística são dele), o deck só empresta commander e
 * cores ao retrato da partida.
 */
@Component({
  selector: 'app-game',
  imports: [
    BrnSelectImports,
    HlmSelectImports,
    NgIcon,
    HlmIconImports,
    BackButton,
    DeckSelect,
    LendSheet,
    QuickDeckSheet,
    RouterLink,
  ],
  providers: [provideIcons({ lucideCirclePlus, lucideDice5, lucidePlay, lucideTriangleAlert, lucideX })],
  templateUrl: './new-match.html',
  styleUrl: './new-match.css',
})
export class NewMatch implements OnInit, OnDestroy {
  private readonly destroy = new Subject<void>();
  private router = inject(Router);
  private userService = inject(UserService);
  private matchService = inject(MatchService);
  private deckService = inject(DeckService);
  private notify = inject(NotificationService);
  private analytics = inject(AnalyticsService);
  /** Chave da Onda 4: dono no assento 1, última mesa, avisos no assento. */
  protected montar = inject(MontarMesaFlag);

  protected readonly minPlayers = MIN_PLAYERS;
  protected readonly maxPlayers = MAX_PLAYERS;

  // Zoneless: tudo o que muda dentro de subscribe é signal, senão a view não reage.
  protected users = signal<PlayerOption[]>([]);
  protected table = signal<TableDecks | null>(null);
  protected loadingDecks = signal(true);
  protected loading = signal(false);

  protected seats = signal<Seat[]>([]);
  protected isFun = signal(false);
  /** Vida com que a mesa começa; a mesa lê pelo localStorage. */
  protected startingLife = signal<number>(40);
  /** Sortear anuncia quem começa assim que a partida abre. */
  protected firstTurnMode = signal<FirstTurnMode>('random');

  protected sheet = signal<SeatSheet>(null);

  /** Linha acima de Começar partida: o que deu errado ao começar (chave ligada). */
  protected startError = signal<string | null>(null);

  /* ─── Montagem nova (chave montarMesa) ─────────────────────── */
  private playgroups = inject(PlaygroupService);
  /** Jogadores, decks e a última mesa chegam juntos: até lá, esqueleto. */
  protected loadingAll = signal(false);
  /** A carga conjunta falhou: sem rede (status 0) ou o servidor recusou. */
  protected loadError = signal<'rede' | 'servidor' | null>(null);
  /** Há mesa aberta neste celular: a tela sem rede oferece Voltar à mesa. */
  protected readonly hasOpenTable = !!globalThis.localStorage?.getItem('matchId');
  /** A última partida da pessoa no playgroup, pronta para repor. */
  protected last = signal<LastTable | null>(null);
  /** O cartão some depois de usado. */
  protected lastUsed = signal(false);
  protected showLast = computed(() => this.montar.ligada() && !!this.last() && !this.lastUsed());
  protected lastLabel = computed(() => {
    const table = this.last();
    return table ? lastTableLabel(table) : '';
  });
  /** Marcas por assento (`seat.key`). */
  protected marks = signal<Record<number, SeatMark>>({});
  /** Região viva: o que o leitor de tela anuncia. */
  protected announcement = signal('');
  /** A pessoa já mexeu na montagem: repetir a última mesa oferece Desfazer. */
  private touched = false;
  protected readonly ownerId = Number(globalThis.localStorage?.getItem('user-id')) || 0;
  protected readonly lifePresets = LIFE_PRESETS;
  /** Playgroup só com o dono (chave ligada): no lugar do assento 2, o convite. */
  protected alone = computed(() => this.montar.ligada() && this.isAlone(this.users()));
  protected groupName = computed(() => this.playgroupName());
  /** Tocou em Começar com falta: daí em diante as faltas ficam à vista. */
  private attempted = signal(false);
  /** O que falta em cada assento (jogador, deck, repetido). */
  private issues = computed(() => seatIssues(this.seats(), this.users()));
  /** Começar desabilitado (menos de 2 assentos) diz por quê. */
  protected startLabel = computed(() => {
    if (!this.montar.ligada() || this.seats().length >= MIN_PLAYERS) return null;
    return this.alone()
      ? 'Começar partida: convide alguém para jogar'
      : `Começar partida: a mesa precisa de pelo menos ${MIN_PLAYERS} jogadores`;
  });

  private nextKey = 0;

  private decksById = computed(
    () => new Map((this.table()?.decks ?? []).map(deck => [deck.id, deck] as const)),
  );

  /** Deck → número do assento que o usa. Um deck físico não joga em dois lugares. */
  protected takenBy = computed(() => {
    const taken: Record<string, number> = {};
    this.seats().forEach((seat, index) => {
      if (seat.deckId) taken[seat.deckId] = index + 1;
    });
    return taken;
  });

  /**
   * Cor da mesa: a primeira cor do primeiro assento com deck. Tinge o brilho
   * do topo da tela — a luz vem do dado, não da marca.
   */
  protected tableRgb = computed(() => {
    for (let i = 0; i < this.seats().length; i++) {
      const rgb = this.seatRgb(i);
      if (rgb) return rgb;
    }
    return null;
  });

  protected sheetPlayer = computed(() => {
    const sheet = this.sheet();
    return sheet ? this.userAt(sheet.seat) ?? null : null;
  });

  ngOnInit(): void {
    this.analytics.track('montagem_iniciada', {});
    if (this.montar.ligada()) {
      this.loadMontagem();
      return;
    }
    // A mesa nasce com dois lugares: é o mínimo que a partida aceita.
    this.addPlayer();
    this.addPlayer();

    this.userService.getUsers()
      .pipe(takeUntil(this.destroy))
      .subscribe({
        next: users => {
          this.users.set(users ?? []);

          if (this.users().length === 0) {
            this.notify.warning('Nenhum jogador cadastrado ainda.', {
              description: 'Cadastre os jogadores antes de iniciar uma partida.'
            });
          }
        },
        error: error => {
          this.notify.apiError(error, { fallback: 'Não foi possível carregar a lista de jogadores.' });
        }
      });

    this.loadDecks();
  }

  ngOnDestroy(): void {
    this.destroy.next();
    this.destroy.complete();
  }

  /**
   * Montagem nova: jogadores, decks e a última partida numa carga só. A mesa
   * abre com o dono no assento 1 (nome e último deck) e um assento vazio; a
   * última partida vira o cartão "Mesma mesa da última vez". Sem a última
   * partida (erro ou primeira vez), a tela abre sem o cartão.
   */
  protected loadMontagem(): void {
    this.loadingAll.set(true);
    this.loadError.set(null);
    forkJoin({
      users: this.userService.getUsers(),
      table: this.deckService.table(),
      last: this.matchService
        .getMatchesByUser(this.ownerId, { limit: 1 })
        .pipe(catchError(() => of([] as MatchDto[]))),
    })
      .pipe(takeUntil(this.destroy))
      .subscribe({
        next: ({ users, table, last }) => {
          const members = users ?? [];
          this.users.set(members);
          this.table.set(table);
          this.loadingDecks.set(false);
          this.last.set(lastTable(last[0], members, table.decks));
          const ownerSeated = members.some(user => user.id === this.ownerId);
          const owner: Seat = { key: this.nextKey++, userId: ownerSeated ? this.ownerId : null, deckId: null };
          // Só o dono no playgroup: o assento 2 vira o convite.
          this.seats.set(
            this.isAlone(members) ? [owner] : [owner, { key: this.nextKey++, userId: null, deckId: null }],
          );
          if (ownerSeated) this.preselect(0);
          this.loadingAll.set(false);
        },
        error: (error: unknown) => {
          this.loadingAll.set(false);
          this.loadingDecks.set(false);
          this.loadError.set((error as { status?: number })?.status === 0 ? 'rede' : 'servidor');
        },
      });
  }

  private isAlone(members: readonly PlayerOption[]): boolean {
    return members.length > 0 && members.every(member => member.id === this.ownerId);
  }

  /** Sem rede ao abrir: Tentar de novo refaz a carga conjunta. */
  protected retryLoad(): void {
    this.loadMontagem();
  }

  protected backToTable(): void {
    this.router.navigate(['/match']);
  }

  /* ─── Mesma mesa da última vez ─────────────────────────────── */

  /**
   * Repõe jogadores, decks, ordem e vida da última partida e rola até
   * Começar partida. Se a montagem já tinha sido mexida, um aviso oferece
   * Desfazer por 6 s.
   */
  protected repeatLast(): void {
    const table = this.last();
    if (!table) return;

    const before: Montagem | null = this.touched
      ? { seats: this.seats(), life: this.startingLife(), marks: this.marks() }
      : null;
    const group = this.playgroupName();
    const seats: Seat[] = table.seats.map(seat => ({ key: this.nextKey++, userId: seat.userId, deckId: seat.deckId }));
    const marks: Record<number, SeatMark> = {};
    table.seats.forEach((seat, index) => {
      if (!seat.gap) return;
      marks[seats[index]!.key] = {
        field: seat.gap.kind === 'saiu' ? 'player' : 'deck',
        text: gapText(seat.gap, group),
        announce: gapAnnouncement(seat.gap, index + 1, group),
      };
    });

    this.seats.set(seats);
    this.marks.set(marks);
    this.startingLife.set(table.startingLife);
    this.lastUsed.set(true);
    this.touched = true;

    const ready = table.seats.filter(seat => !seat.gap).length;
    const firstGap = Object.values(marks)[0];
    this.announce(
      `Mesa repetida. ${ready} ${ready === 1 ? 'assento pronto' : 'assentos prontos'}.${firstGap ? ` ${firstGap.announce}` : ''}`,
    );
    this.scrollToStart();

    if (before) {
      this.notify.info('Mesa trocada pela da última vez.', {
        id: 'mesa-trocada',
        duration: UNDO_MS,
        action: { label: 'Desfazer', onClick: () => this.restore(before) },
      });
    }
  }

  /** Desfazer: a montagem volta exatamente como estava, com o cartão de volta. */
  private restore(before: Montagem): void {
    this.seats.set(before.seats);
    this.startingLife.set(before.life);
    this.marks.set(before.marks);
    this.lastUsed.set(false);
    this.announce('Montagem anterior de volta.');
  }

  private playgroupName(): string {
    return this.playgroups.active()?.name ?? 'playgroup';
  }

  /** Anuncia na região viva; limpar antes faz o mesmo texto ser lido de novo. */
  protected announce(text: string): void {
    this.announcement.set('');
    setTimeout(() => this.announcement.set(text), 50);
  }

  /** Rola até Começar partida (direto com movimento reduzido). */
  private scrollToStart(): void {
    setTimeout(() => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const root = document.scrollingElement ?? document.documentElement;
      root.scrollTo({ top: root.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /** Tira a marca do assento. */
  protected clearMark(key: number): void {
    if (!this.marks()[key]) return;
    this.marks.update(marks => {
      const next = { ...marks };
      delete next[key];
      return next;
    });
  }

  /**
   * A falta à vista no assento: a marca da última mesa (quem saiu, deck que
   * não existe mais) tem prioridade; jogador repetido aparece na hora; jogador
   * ou deck vazio só depois de tocar em Começar.
   */
  protected issueOf(index: number): SeatMark | null {
    const mark = this.markOf(index);
    if (mark) return mark;
    if (!this.montar.ligada()) return null;
    const issue = this.issues()[index];
    if (!issue) return null;
    return issue.kind === 'repetido' || this.attempted() ? issue : null;
  }

  /** A falta do assento, à vista ou não: é o que Começar confere. */
  private pendingOf(index: number): SeatMark | null {
    return this.markOf(index) ?? this.issues()[index] ?? null;
  }

  /** Rola até o assento e põe o foco no seletor que falta. */
  private focusSeat(index: number, field: 'player' | 'deck'): void {
    const key = this.seats()[index]?.key;
    if (key === undefined) return;
    setTimeout(() => {
      const card = document.getElementById(`seat-${key}`);
      const target =
        field === 'player'
          ? card?.querySelector<HTMLElement>('hlm-select-trigger button')
          : document.getElementById(`seat-deck-${key}`);
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      card?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
      target?.focus({ preventScroll: true });
    });
  }

  /* ─── Rótulos do assento (chave montarMesa) ────────────────── */

  protected playerLabel(index: number): string {
    return `Jogador do assento ${index + 1}: ${this.userAt(index)?.name ?? 'escolher'}`;
  }

  protected deckLabel(index: number): string | null {
    if (!this.montar.ligada()) return null;
    const number = index + 1;
    const seat = this.seats()[index];
    const player = this.userAt(index);
    if (!seat || !player) return `Deck do assento ${number}: escolha o jogador primeiro`;
    const deck = this.deckAt(index);
    if (!deck) return `Deck do assento ${number}: escolher`;
    return deck.owner.id !== seat.userId
      ? `Deck do assento ${number}: ${deck.name}, emprestado de ${deck.owner.name}`
      : `Deck do assento ${number}: ${deck.name}, de ${player.name}`;
  }

  protected removeLabel(index: number): string {
    if (!this.montar.ligada()) return 'Remover jogador';
    const player = this.userAt(index);
    return player ? `Remover ${player.name} do assento ${index + 1}` : `Remover o assento ${index + 1}`;
  }

  protected markOf(index: number): SeatMark | null {
    const seat = this.seats()[index];
    return seat ? this.marks()[seat.key] ?? null : null;
  }

  protected loadDecks(): void {
    this.loadingDecks.set(true);
    this.deckService.table()
      .pipe(takeUntil(this.destroy))
      .subscribe({
        next: table => {
          this.table.set(table);
          this.loadingDecks.set(false);
          // Jogador escolhido antes de os decks chegarem ganha a pré-seleção agora.
          this.seats().forEach((seat, index) => {
            if (seat.userId !== null && !seat.deckId) this.preselect(index);
          });
        },
        error: error => {
          this.loadingDecks.set(false);
          this.notify.apiError(error, { fallback: 'Não foi possível carregar os decks.' });
        }
      });
  }

  /* ─── Assentos ─────────────────────────────────────────────── */

  protected addPlayer(): void {
    if (this.seats().length >= MAX_PLAYERS) {
      // Com a chave ligada o botão some com a mesa cheia; o subtítulo explica.
      if (!this.montar.ligada()) {
        this.notify.warning(`Uma partida aceita no máximo ${MAX_PLAYERS} jogadores.`, { id: FORM_WARNING });
      }
      return;
    }

    this.seats.update(seats => [...seats, { key: this.nextKey++, userId: null, deckId: null }]);
    this.touched = true;
  }

  protected removePlayer(index: number): void {
    const key = this.seats()[index]?.key;
    this.seats.update(seats => seats.filter((_, i) => i !== index));
    this.touched = true;
    if (key !== undefined) this.clearMark(key);
    this.notify.info(`Assento ${index + 1} removido da mesa.`);
  }

  /** Trocar o jogador limpa o deck: o deck do assento anterior não é dele. */
  protected setPlayer(index: number, value: unknown): void {
    const userId = value === null || value === undefined || value === '' ? null : Number(value);
    const key = this.seats()[index]?.key;
    this.patchSeat(index, { userId, deckId: null });
    this.touched = true;
    // Outro jogador: a marca de "saiu" ou de "deck" era do anterior.
    if (key !== undefined && userId !== null) this.clearMark(key);
    if (userId !== null) this.preselect(index);
  }

  protected pickDeck(index: number, deckId: string): void {
    this.patchSeat(index, { deckId });
    this.touched = true;
    const key = this.seats()[index]?.key;
    if (key !== undefined && this.marks()[key]?.field === 'deck') this.clearMark(key);
  }

  /** O último deck que o jogador levou à mesa (próprio ou emprestado), se estiver livre. */
  private preselect(index: number): void {
    const table = this.table();
    const seat = this.seats()[index];
    if (!table || !seat || seat.userId === null) return;

    const taken = new Set(Object.keys(this.takenBy()));
    if (seat.deckId) taken.delete(seat.deckId);

    const deckId = preselectDeck(seat.userId, table.decks, table.lastDeckByUser, taken);
    if (deckId) this.patchSeat(index, { deckId });
  }

  private patchSeat(index: number, patch: Partial<Seat>): void {
    this.seats.update(seats => seats.map((seat, i) => (i === index ? { ...seat, ...patch } : seat)));
  }

  /* ─── Leitura do assento, para o template ──────────────────── */

  protected userAt(index: number): PlayerOption | undefined {
    const userId = this.seats()[index]?.userId;
    return userId === null || userId === undefined
      ? undefined
      : this.users().find(user => user.id === userId);
  }

  protected deckAt(index: number): DeckOption | null {
    const deckId = this.seats()[index]?.deckId;
    return deckId ? this.decksById().get(deckId) ?? null : null;
  }

  /** Decks do próprio jogador — os emprestados entram pela folha. */
  protected ownDecks(index: number): DeckOption[] {
    const userId = this.seats()[index]?.userId;
    if (userId === null || userId === undefined) return [];
    return (this.table()?.decks ?? []).filter(deck => deck.owner.id === userId);
  }

  /** Existe deck de outra conta para emprestar a este assento? */
  protected canBorrow(index: number): boolean {
    const userId = this.seats()[index]?.userId;
    return (this.table()?.decks ?? []).some(deck => deck.owner.id !== userId);
  }

  /**
   * Canais RGB da primeira cor do deck escolhido — é o que tinge a placa.
   * `null` (assento sem deck, ou deck incolor) deixa a placa neutra.
   */
  protected seatRgb(index: number): string | null {
    const deck = this.deckAt(index);
    return deck ? colorsRgb(deck.colors) : null;
  }

  /** Inicial do jogador escolhido, para o avatar do assento. */
  protected initial(index: number): string {
    return this.userAt(index)?.name.trim().charAt(0).toUpperCase() ?? '?';
  }

  /** Ícone de perfil do jogador do assento, quando ele tem um. */
  protected avatarFor(index: number): string | null {
    return this.userAt(index)?.avatar ?? null;
  }

  /* ─── Folhas ───────────────────────────────────────────────── */

  protected openSheet(kind: 'lend' | 'new', seat: number): void {
    this.sheet.set({ kind, seat });
  }

  protected closeSheet(): void {
    this.sheet.set(null);
  }

  protected onLent(deckId: string): void {
    const sheet = this.sheet();
    if (sheet) this.pickDeck(sheet.seat, deckId);
    this.closeSheet();
  }

  /** O deck criado entra na lista da mesa e já fica escolhido no assento. */
  protected onCreated(deck: DeckOption): void {
    const sheet = this.sheet();
    this.table.update(table =>
      table ? { ...table, decks: [deck, ...table.decks] } : { decks: [deck], lastDeckByUser: {} },
    );
    if (sheet) this.pickDeck(sheet.seat, deck.id);
    this.closeSheet();
  }

  /* ─── Ajustes da mesa ──────────────────────────────────────── */

  protected toggleFun(): void {
    this.isFun.update(value => !value);
  }

  protected setStartingLife(life: number): void {
    this.startingLife.set(life);
    this.touched = true;
  }

  protected cycleStartingLife(): void {
    const index = LIFE_PRESETS.indexOf(this.startingLife() as (typeof LIFE_PRESETS)[number]);
    this.startingLife.set(LIFE_PRESETS[(index + 1) % LIFE_PRESETS.length]!);
  }

  protected toggleFirstTurn(): void {
    this.firstTurnMode.update(mode => (mode === 'random' ? 'manual' : 'random'));
  }

  /* ─── Começar ──────────────────────────────────────────────── */

  protected onSubmit(): void {
    const seats = this.seats();

    // Chave ligada: o que falta aparece no próprio assento, sem toast.
    if (this.montar.ligada()) {
      if (seats.length < MIN_PLAYERS) return;
      const pending = seats
        .map((_, index) => ({ index, issue: this.pendingOf(index) }))
        .filter((entry): entry is { index: number; issue: SeatMark } => entry.issue !== null);
      if (pending.length > 0) {
        const first = pending[0]!;
        this.attempted.set(true);
        this.announce(issuesAnnouncement(pending.length, first.issue.announce));
        this.focusSeat(first.index, first.issue.field);
        return;
      }
    }

    if (seats.length < MIN_PLAYERS) {
      this.notify.warning(`Uma partida precisa de pelo menos ${MIN_PLAYERS} jogadores.`, { id: FORM_WARNING });
      return;
    }

    if (seats.some(seat => seat.userId === null || !seat.deckId)) {
      this.notify.warning('Escolha o jogador e o deck de cada assento antes de começar.', { id: FORM_WARNING });
      return;
    }

    const repeated = this.findRepeatedPlayer(seats);
    if (repeated) {
      this.notify.warning(`${repeated} está em mais de um assento.`, {
        id: FORM_WARNING,
        description: 'Cada jogador só pode ocupar um assento da mesa.'
      });
      return;
    }

    const payload: CreateMatchPayload = {
      isFun: this.isFun(),
      players: seats.map(seat => ({ userId: seat.userId!, deckId: seat.deckId! })),
    };

    // Um toque por vez: o segundo toque não cria outra partida.
    if (this.loading()) return;
    this.loading.set(true);
    this.startError.set(null);
    this.saveOpenTable(() => this.createMatch(payload, seats));
  }

  /**
   * A mesa aberta deste celular vai ao servidor antes de a nova tomar o lugar
   * dela (vale com a chave em qualquer posição). Partida já encerrada ou que
   * não existe mais não tem o que salvar; qualquer outra falha segura a nova.
   */
  private saveOpenTable(then: () => void): void {
    const pending = pendingOpenTable(localStorage);
    if (!pending) {
      then();
      return;
    }

    this.matchService.saveTable(pending.matchId, pending.tableState)
      .pipe(takeUntil(this.destroy))
      .subscribe({
        next: () => then(),
        error: error => {
          if (isClosedTableError(error)) {
            localStorage.removeItem(OPEN_TABLE_KEYS.seats);
            localStorage.removeItem('match-snapshot');
            then();
            return;
          }
          this.loading.set(false);
          this.failStart('Não foi possível salvar a mesa aberta. Tente de novo.');
        },
      });
  }

  /** Com a chave ligada, o erro fica na linha acima do botão; desligada, é o toast de hoje. */
  private failStart(text: string): void {
    if (this.montar.ligada()) this.startError.set(text);
    else this.notify.warning(text, { id: FORM_WARNING });
  }

  private createMatch(payload: CreateMatchPayload, seats: Seat[]): void {
    this.matchService.startMatch(payload)
      .pipe(takeUntil(this.destroy))
      .subscribe({
        next: data => {
          this.loading.set(false);
          this.analytics.track('partida_iniciada', { jogadores: seats.length, quatro_fun: !!payload.isFun });

          localStorage.setItem('matchId', String(data.matchId));
          localStorage.setItem('match-start', Date.now().toString());
          // A vida inicial é estado de mesa, não de partida: só o front a usa.
          localStorage.setItem(STARTING_LIFE_KEY, String(this.startingLife()));

          this.notify.success('Partida iniciada!', {
            description: this.startDescription(seats)
          });
          this.router.navigate(['/match']);
        },
        error: error => {
          this.loading.set(false);
          if (this.montar.ligada()) {
            // A montagem fica como está: a linha acima do botão explica.
            this.failStart(
              error?.status === 0
                ? 'Sem conexão. Nada foi perdido: toque de novo quando a rede voltar.'
                : 'Não foi possível começar a partida. Tente de novo.',
            );
            return;
          }
          this.notify.apiError(error, { fallback: 'Não foi possível iniciar a partida.' });
        }
      });
  }

  /** Aviso de abertura: quem começa, quando o primeiro turno é sorteado. */
  private startDescription(seats: Seat[]): string {
    const count = seats.length;

    if (this.firstTurnMode() !== 'random' || count === 0) {
      return `Boa sorte para os ${count} jogadores da mesa.`;
    }

    const drawn = seats[Math.floor(Math.random() * count)]!;
    const name = this.users().find(user => user.id === drawn.userId)?.name;
    return name ? `${name} começa jogando.` : `Boa sorte para os ${count} jogadores da mesa.`;
  }

  /** Devolve o nome do primeiro jogador escolhido em dois assentos, se houver. */
  private findRepeatedPlayer(seats: Seat[]): string | null {
    const seen = new Set<number>();

    for (const seat of seats) {
      if (seat.userId === null) continue;

      if (seen.has(seat.userId)) {
        return this.users().find(user => user.id === seat.userId)?.name ?? 'Esse jogador';
      }

      seen.add(seat.userId);
    }

    return null;
  }
}
