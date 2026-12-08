import { ApplicationRef, Component, ElementRef, HostListener, OnDestroy, OnInit, afterRenderEffect, computed, effect, inject, PLATFORM_ID, signal } from '@angular/core';
import { FocusTrapFactory } from '@angular/cdk/a11y';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { BrnSheetImports } from '@spartan-ng/brain/sheet';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { BrnDialogImports } from '@spartan-ng/brain/dialog';
import { HlmDialogImports, HlmDialog } from '@spartan-ng/helm/dialog';
import { HlmRadioGroupImports } from '@spartan-ng/helm/radio-group';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { CommanderHitBatch, LifeGrid, SeatPlayer } from './life-grid/life-grid';
import { SEAT_COLOR_ORDER, SEAT_COLORS, SeatColorCode } from './seat-colors';
import { CounterMap, CounterType, normalizeCounters } from './counters';
import { DiceRoll, RadialMenu, TableCommand } from './radial-menu/radial-menu';
import { applyCommanderDamage, CommanderDamage, normalizeCommanderDamage } from './commander-damage';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { MTG_ICONS } from '../../shared/icons/mtg-icons';
import { NotificationService } from '../../shared/notification/notification.service';
import { MatchService } from '../../services/match-service';
import { MatchDto, TableState } from '../../models/match.models';
import { AUTOSAVE_MS, clockTime, describeDiff, lifeLine, sameTable, toTableState } from './table-state';
import { AnalyticsService } from '../../shared/analytics/analytics.service';
import { MesaAssentoFlag } from './mesa-assento.flag';
import { MesaLeituraFlag } from './mesa-leitura.flag';
import { GESTURE_LINES, GESTURES_TITLE } from './gestures';
import { watchInputModality } from './input-modality';
import { MesaFocusTrap, focusTableHub } from './mesa-focus-trap';
import { isOpen } from '../../shared/match-status';
import { revived } from './life-grid/seat-out';
import { restartCopy, RestartCopy, restartSeats } from './restart';
import { Subscription, switchMap, tap, timeout } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import {
  closedResult,
  conflictWinner,
  FINISH_TIMEOUT_MS,
  FinishQueue,
  FinishSettled,
  finishFailure,
  isOffline,
  keepsInQueue,
  queuedNotice,
} from './finish-queue';
import { CreateMatchPayload, FinishMatchPayload } from '../../models/match.models';

const SEATS_KEY = 'match-seats';
/** Vida escolhida na tela de nova partida; ausente cai no padrão de Commander. */
const STARTING_LIFE_KEY = 'match-starting-life';
const STARTING_LIFE = 40;
/** A partida como a API devolveu na última abertura: nomes e comandantes para abrir sem rede. */
const SNAPSHOT_KEY = 'match-snapshot';

/** Turno salvo, ou 1 quando ausente (mesa de antes da contagem) ou inválido. */
/** Tempo da batida do vencedor na mesa antes de voltar para a home. Casado
 *  com o brilho de 600ms em life-grid.css, mais uma pausa para ser lido. */
const CROWN_MS = 900;

function validTurn(raw: unknown): number {
  const value = Math.trunc(Number(raw));
  return Number.isFinite(value) && value >= 1 ? value : 1;
}

/** Estado da mesa (ordem, cor, vida, veneno, contadores, dano de comandante e
 *  turno), preso à partida que o gerou. */
interface StoredSeats {
  matchId: number;
  /** Turno da mesa. Ausente em saves antigos (vale 1). */
  turn?: number;
  /** Quando esta mesa mudou pela última vez neste celular (ms) — a pergunta
   *  "qual mesa usar" mostra a hora das duas. Ausente em saves antigos. */
  updatedAt?: number;
  /** Hora (ms) da mesa do servidor que este celular já conhece. Uma salva lá
   *  até essa hora é a própria mesa deste celular, não de outro. */
  syncedAt?: number;
  // `counters` é opcional na leitura: saves gravados antes da feature não têm o campo.
  seats: {
    userId: number;
    seatColor: SeatColorCode;
    life: number;
    poison: number;
    counters?: CounterMap;
    commanderDamage?: CommanderDamage;
  }[];
}

/** Assento da mesa + o usuário real por trás dele. */
interface MatchSeat extends SeatPlayer {
  userId: number;
  poison: number;
  counters: CounterMap;
  commanderDamage: CommanderDamage;
}

/** A mesa salva no servidor diverge da deste celular: quem continua? */
interface RestoreChoice {
  server: TableState;
  serverAt: Date;
  local: TableState;
  localAt: Date | null;
  /** "cor de Ana, vida de Bruno": o motivo da pergunta. */
  diff: string;
}

@Component({
  selector: 'app-match',
  standalone: true,
  imports: [
    LifeGrid,
    RadialMenu,
    MesaFocusTrap,
    BrnDialogImports,
    HlmDialogImports,
    HlmRadioGroupImports,
    HlmButtonImports,
    HlmSkeletonImports,
    NgIcon,
    HlmIcon,
  ],
  providers: [provideIcons({ mtgPoison: MTG_ICONS['mtgPoison']! })],
  templateUrl: './match.html',
  styleUrls: ['./match.css', './match-leitura.css'],
  host: { '[class.leitura]': 'leitura.ligada()' },
})
export class Match implements OnInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);
  private notify = inject(NotificationService);
  private matchService = inject(MatchService);
  private appRef = inject(ApplicationRef);
  private document = inject(DOCUMENT);
  private analytics = inject(AnalyticsService);
  private finishQueue = inject(FinishQueue);
  /** Mesa centrada no assento (chave do plano mesa-assento). */
  protected mesa = inject(MesaAssentoFlag);
  /** Pacote Mesa (leitura e acessibilidade): chave do plano mesa-leitura. */
  protected leitura = inject(MesaLeituraFlag);

  protected players = signal<MatchSeat[]>([]);
  protected loading = signal(true);
  protected finishing = signal(false);
  protected selectedWinnerId = signal<number | null>(null);
  /** Assento do vencedor durante a batida final, antes de sair da mesa. */
  protected crownedSeatId = signal<number | null>(null);
  /** Modo de trocar assentos de lugar. */
  protected arranging = signal(false);
  protected pickedSeatId = signal<number | null>(null);
  /** Turno da mesa: toque duplo na moeda soma um. */
  protected turn = signal(1);
  /** Comandos da mesa, abertos pelo hub central. */
  protected menuOpen = signal(false);
  /** Golpes de comandante entregues à mesa quando a rosca fecha. */
  protected commanderHits = signal<CommanderHitBatch | null>(null);
  /** Somados enquanto a rosca está aberta, por `vítima:fonte`. */
  private pendingHits = new Map<string, { victimId: number; sourceId: number; amount: number }>();
  private hitSeq = 0;
  /** Resultado do último sorteio, mostrado na vista de Dado. */
  protected diceResult = signal<DiceRoll | null>(null);
  private diceSeq = 0;
  /** Salvamento no servidor, para o cartão Salvar dizer a verdade. */
  protected saveStatus = signal<{ saving: boolean; failed: boolean; savedAt: Date | null }>({
    saving: false,
    failed: false,
    savedAt: null,
  });
  /** Pergunta de qual mesa usar quando a salva e a local divergem. */
  protected restoreChoice = signal<RestoreChoice | null>(null);
  /** Mesa nova: confirmação de "Recomeçar" aberta (texto do copy deck). */
  protected restartAsk = signal<RestartCopy | null>(null);
  /** Recomeçar em curso: descartando a partida e abrindo a nova. */
  protected restarting = signal(false);
  /** Painel "Gestos da mesa" (pacote Mesa): só abre pela fatia Gestos. */
  protected gesturesOpen = signal(false);
  protected readonly gesturesTitle = GESTURES_TITLE;
  protected readonly gestureLines = GESTURE_LINES;
  /**
   * Mesa nova, encerrando: null = jogando. `picked` é o assento com a
   * confirmação aberta; `noWinner` é a confirmação de fechar sem vencedor.
   */
  protected ending = signal<{ picked: number | null; noWinner: boolean } | null>(null);
  /** Pacote Mesa: Quem venceu? prende o foco na mesa inteira (decisão foco-quem-venceu). */
  private endTrapOn = computed(() => {
    const end = this.ending();
    return this.leitura.ligada() && end !== null && !end.noWinner;
  });
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private focusTraps = inject(FocusTrapFactory);

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    effect(onCleanup => {
      if (this.leitura.ligada()) onCleanup(watchInputModality(this.document));
    });
    afterRenderEffect(onCleanup => {
      if (!this.endTrapOn()) return;
      const trap = this.focusTraps.create(this.host.nativeElement);
      const doc = this.document;
      doc.querySelector<HTMLElement>('.end-hub button')?.focus();
      onCleanup(() => {
        trap.destroy();
        setTimeout(() => {
          const active = doc.activeElement;
          if (!active || active === doc.body || !active.isConnected) focusTableHub(doc);
        });
      });
    });
  }
  protected endingSeats = computed(() => {
    const end = this.ending();
    return end ? { picked: end.picked, sending: this.finishing() } : null;
  });
  /** Sem rede e sem a mesa neste celular: a tela "Sem conexão". */
  protected noConnection = signal(false);
  /** Encerramento guardado na fila: a mesa fica travada até o envio. */
  protected queuedFinish = signal(false);
  /** Aviso de saída (encerrada em outro celular / encerramento recusado). */
  protected leaveNotice = signal<{ title: string; body: string } | null>(null);
  /** A mesa abriu pelo celular, sem o servidor: ao voltar a rede, compara. */
  private openedOffline = false;
  /** Hora (ms) da mesa do servidor que este celular conhece; vai em match-seats. */
  private syncedAt: number | undefined;
  private settledSub: Subscription | null = null;
  private readonly onOnline = () => this.backOnline();
  /** Início da partida (ms), para o cronômetro dos comandos. */
  protected startedAt = signal(Date.now());
  private matchId: number | null = null;
  /** Mudou algo desde o último salvamento no servidor? O automático só sai se sim. */
  private dirty = false;
  private autosave: ReturnType<typeof setInterval> | null = null;

  protected menuSeats = computed(() =>
    this.players().map(p => ({
      id: p.id,
      name: p.name,
      seatColor: p.seatColor,
      commander: p.commander,
      life: p.life,
      commanderDamage: p.commanderDamage,
    })),
  );

  protected lifeOf = lifeLine;
  protected timeOf = clockTime;
  /** Vida inicial da mesa (a de "Voltar todo mundo para 40"). */
  protected startingLifeValue = signal(STARTING_LIFE);


  protected playersByLife = computed(() =>
    [...this.players()].sort((a, b) => b.life - a.life)
  );

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const matchId = Number(localStorage.getItem('matchId'));
    if (!matchId || isNaN(matchId)) {
      this.clearMatchKeys();
      this.notify.warning('Partida inválida.', {
        description: 'Inicie uma nova partida para abrir a mesa.'
      });
      this.router.navigate(['/play']);
      return;
    }

    this.matchId = matchId;
    this.settledSub = this.finishQueue.settled.subscribe(done => this.onQueueSettled(done));
    this.finishQueue.watch(matchId);
    window.addEventListener('online', this.onOnline);

    // Encerramento na fila desta partida: a mesa abre travada e o envio sai.
    const queued = this.finishQueue.pendingFor(matchId);
    if (queued) {
      this.queuedFinish.set(true);
      this.loading.set(false);
      // Sem a mesa no celular, a tela diz o que espera e deixa ir ao painel.
      if (!this.openFromPhone(matchId)) {
        this.leaveNotice.set({ title: 'Enviando', body: queuedNotice(queued.winnerName) });
      }
      this.finishQueue.flush();
      return;
    }
    this.load();
  }

  /**
   * Busca a partida. Só 404 e partida encerrada apagam a mesa do celular;
   * sem rede (ou com a sessão vencida), a mesa abre com o que está guardado.
   */
  private load(): void {
    const matchId = this.matchId;
    if (matchId === null) return;

    this.matchService.getMatchById(matchId).subscribe({
      next: (match) => {
        localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(match));
        this.noConnection.set(false);

        // Encerrada em outro celular: explica antes de sair (states-mesa-assento).
        if (!isOpen(match)) {
          this.clearMatchKeys();
          this.loading.set(false);
          this.players.set([]);
          this.leaveNotice.set({ title: 'Partida encerrada em outro celular', body: closedResult(match.winner?.name) });
          return;
        }

        const continuing = this.openedOffline;
        const hadLocal = this.getStoredSeats(matchId) !== null;
        this.openedOffline = false;
        this.restoreTable(match, matchId, continuing ? this.saveStatus().savedAt ?? new Date(0) : undefined);
        this.loading.set(false);
        if (!this.autosave) this.autosave = setInterval(() => this.saveTable(false), AUTOSAVE_MS);
        // A mesa deste celular tem o que o servidor não tem (voltou a rede, ou
        // o login depois da sessão expirada): o envio pendente sai agora.
        if (hadLocal && this.dirty && !this.restoreChoice()) this.saveTable(false);
      },
      error: (error) => {
        if (error instanceof HttpErrorResponse && error.status === 404) {
          this.analytics.track('mesa_restaurada', { origem: 'falhou' });
          this.notify.apiError(error, { fallback: 'Não foi possível carregar a partida.' });
          this.clearMatchKeys();
          this.router.navigate(['/play']);
          return;
        }
        // Sem rede, servidor fora ou sessão vencida: a partida continua aberta.
        if (this.openFromPhone(matchId)) {
          this.loading.set(false);
          return;
        }
        if (finishFailure(error) === 'expired') {
          this.router.navigate(['/']);
          return;
        }
        this.analytics.track('mesa_restaurada', { origem: 'falhou' });
        this.loading.set(false);
        this.noConnection.set(true);
      }
    });
  }

  /** "Tentar de novo" da tela "Sem conexão". */
  protected retryOpen(): void {
    this.noConnection.set(false);
    this.loading.set(true);
    this.load();
  }

  protected goToDashboard(): void {
    this.leaveNotice.set(null);
    this.router.navigate(['/dashboard'], { state: { leaveTable: true } });
  }

  /**
   * Abre a mesa só com o que está no celular: a partida da última abertura
   * (nomes e comandantes) e os assentos guardados. O ponto de "não salvo" fica
   * aceso até o servidor receber a mesa.
   */
  private openFromPhone(matchId: number): boolean {
    const local = this.getStoredSeats(matchId);
    const snapshot = this.getSnapshot(matchId);
    if (!local || !snapshot) return false;

    this.openedOffline = true;
    this.syncedAt = local.syncedAt;
    this.players.set(this.buildSeats(snapshot, local));
    this.turn.set(validTurn(local.turn));
    this.startingLifeValue.set(this.startingLife());
    const start = Number(localStorage.getItem('match-start'));
    this.startedAt.set(start > 0 ? start : new Date(snapshot.matchDate).getTime() || Date.now());
    this.saveStatus.set({
      saving: false,
      failed: true,
      savedAt: local.syncedAt ? new Date(local.syncedAt) : snapshot.tableSavedAt ? new Date(snapshot.tableSavedAt) : null,
    });
    this.dirty = true;
    this.analytics.track('mesa_restaurada', { origem: 'celular' });
    if (!this.autosave) this.autosave = setInterval(() => this.saveTable(false), AUTOSAVE_MS);
    return true;
  }

  private getSnapshot(matchId: number): MatchDto | null {
    try {
      const raw = localStorage.getItem(SNAPSHOT_KEY);
      const match = raw ? (JSON.parse(raw) as MatchDto) : null;
      return match && match.id === matchId && Array.isArray(match.playersConnection) ? match : null;
    } catch {
      return null;
    }
  }

  /** A rede voltou: abre de verdade (se abriu pelo celular) ou manda o que ficou. */
  private backOnline(): void {
    if (this.queuedFinish() || this.leaveNotice()) return;
    if (this.openedOffline || this.noConnection()) {
      this.load();
      return;
    }
    if (this.saveStatus().failed) this.saveTable(false);
  }

  /** A fila mandou o encerramento desta mesa (ou outro celular chegou antes). */
  private onQueueSettled(done: FinishSettled): void {
    if (done.matchId !== this.matchId) return;
    this.queuedFinish.set(false);
    if (done.kind === 'sent') {
      this.leaveNotice.set(null);
      this.router.navigate(['/dashboard']);
      return;
    }
    this.crownedSeatId.set(null);
    // Recusa definitiva: a mesa destrava e o vencedor pode ser escolhido de novo.
    if (done.kind === 'rejected') {
      if (this.players().length === 0) this.leaveNotice.set({ title: 'Não foi possível encerrar a partida', body: done.result });
      else this.leaveNotice.set(null);
      return;
    }
    this.leaveNotice.set({ title: 'Outro celular já encerrou esta partida', body: `${done.result} Nada deste celular foi enviado.` });
  }

  /** Retoma a mesa como ela estava: mesma ordem, cores, vidas e veneno. */
  private buildSeats(match: MatchDto, stored: StoredSeats | null): MatchSeat[] {
    const order = stored?.seats.map(s => s.userId) ?? [];
    const savedByUser = new Map((stored?.seats ?? []).map(s => [s.userId, s]));

    const ordered = [...match.playersConnection].sort((a, b) => {
      const ia = order.indexOf(a.user.id);
      const ib = order.indexOf(b.user.id);
      if (ia === -1 && ib === -1) return a.id - b.id;
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });

    const userIds = match.playersConnection.map(mp => mp.user.id);
    return ordered.map((mp, i) => {
      const saved = savedByUser.get(mp.user.id);
      return {
        id: mp.user.id,
        userId: mp.user.id,
        name: mp.user.name,
        life: saved?.life ?? this.startingLife(),
        poison: saved?.poison ?? 0,
        counters: normalizeCounters(saved?.counters),
        commanderDamage: normalizeCommanderDamage(saved?.commanderDamage, mp.user.id, userIds),
        seatColor: saved?.seatColor ?? SEAT_COLOR_ORDER[i % SEAT_COLOR_ORDER.length]!,
        // Vem sempre da API, nunca do localStorage: o comandante é da partida,
        // não do estado da mesa, e não muda no meio do jogo.
        commander: mp.commander,
      };
    });
  }

  /**
   * Qual mesa abre. Sem nada neste celular, vale a salva no servidor (é o caso
   * de continuar em outro aparelho). As duas existindo e diferentes, a mesa
   * abre com a local e pergunta — escolher sem mostrar seria arriscar apagar
   * a vida de alguém. Iguais, nada a perguntar.
   */
  private restoreTable(match: MatchDto, matchId: number, known?: Date): void {
    const local = this.getStoredSeats(matchId);
    const knownAt = known ?? (local?.syncedAt ? new Date(local.syncedAt) : null);
    const server = match.tableState ?? null;
    const serverAt = match.tableSavedAt ? new Date(match.tableSavedAt) : null;
    // Se a salva no servidor é a que este celular já conhecia (nada mais novo
    // lá: voltou a rede, ou o login depois da sessão expirada), a local é a
    // continuação dela e vai sem perguntar. Mais nova lá: a pergunta de sempre.
    const continuation = knownAt !== null && (!serverAt || serverAt.getTime() <= knownAt.getTime());

    if (server && !local) {
      this.applyServerTable(match, server);
    } else {
      this.players.set(this.buildSeats(match, local));
      this.turn.set(validTurn(local?.turn));
      if (server && local && !continuation) {
        const localTable = toTableState(this.players(), this.startingLife(), this.turn());
        if (!sameTable(server, localTable)) {
          this.restoreChoice.set({
            server,
            serverAt: serverAt ?? new Date(),
            local: localTable,
            localAt: local.updatedAt ? new Date(local.updatedAt) : null,
            diff: describeDiff(server, localTable, new Map(this.players().map(p => [p.userId, p.name]))),
          });
        }
      }
    }

    this.analytics.track('mesa_restaurada', {
      origem: this.restoreChoice() ? 'pergunta' : server && !local ? 'servidor' : local ? 'local' : 'nova',
    });

    this.startingLifeValue.set(this.startingLife());
    const start = Number(localStorage.getItem('match-start'));
    this.startedAt.set(start > 0 ? start : new Date(match.matchDate).getTime() || Date.now());
    this.saveStatus.set({ saving: false, failed: false, savedAt: serverAt });
    // A hora conhecida só avança quando não há pergunta: com ela aberta, quem
    // recarregar antes de responder precisa ver a pergunta de novo.
    if (!this.restoreChoice()) this.syncedAt = serverAt?.getTime();
    else this.syncedAt = local?.syncedAt;
    // Servidor e tela iguais: nada a salvar. Sem mesa no servidor, ou com a
    // pergunta aberta, o próximo automático tem o que gravar.
    this.dirty = this.restoreChoice() !== null || !server
      || (continuation && !sameTable(server, toTableState(this.players(), this.startingLife(), this.turn())));
    if (local) this.persistSeats(false);
  }

  private applyServerTable(match: MatchDto, server: TableState): void {
    if (this.matchId === null) return;
    localStorage.setItem(STARTING_LIFE_KEY, String(server.startingLife));
    const stored: StoredSeats = {
      matchId: this.matchId,
      turn: validTurn(server.turn),
      seats: server.seats.map(seat => ({
        userId: seat.userId,
        seatColor: seat.seatColor as SeatColorCode,
        life: seat.life,
        poison: seat.poison,
        counters: normalizeCounters(seat.counters),
        commanderDamage: seat.commanderDamage,
      })),
    };
    this.players.set(this.buildSeats(match, stored));
    this.turn.set(validTurn(server.turn));
    this.persistSeats(false);
  }

  /** Resposta da pergunta: continuar da mesa salva ou manter a deste celular. */
  protected resolveRestore(useServer: boolean): void {
    const choice = this.restoreChoice();
    if (!choice || this.matchId === null) return;

    if (useServer) {
      this.matchService.getMatchById(this.matchId).subscribe({
        next: match => {
          this.syncedAt = choice.serverAt.getTime();
          this.applyServerTable(match, choice.server);
          this.startingLifeValue.set(choice.server.startingLife);
          this.dirty = false;
          this.restoreChoice.set(null);
          this.notify.success('Mesa salva carregada.');
        },
        error: error => this.notify.apiError(error, { fallback: 'Não consegui carregar a mesa salva.' }),
      });
      return;
    }

    // Manter a local: ela passa a ser a salva no próximo salvamento.
    this.dirty = true;
    this.restoreChoice.set(null);
  }

  /**
   * Grava a mesa no servidor. O automático (a cada 10 min) só sai se algo
   * mudou e fica calado; o do botão sempre sai e confirma na tela.
   */
  protected saveTable(manual: boolean): void {
    if (this.matchId === null || this.saveStatus().saving) return;
    if (!manual && !this.dirty) return;
    // Com a pergunta aberta, salvar escolheria por quem não respondeu.
    if (this.restoreChoice()) return;

    const table = toTableState(this.players(), this.startingLife(), this.turn());
    this.saveStatus.update(status => ({ ...status, saving: true, failed: false }));
    this.dirty = false;

    this.matchService.saveTable(this.matchId, table).subscribe({
      next: ({ savedAt }) => {
        this.analytics.track('mesa_salva', { resultado: 'ok', origem: manual ? 'botao' : 'auto' });
        this.saveStatus.set({ saving: false, failed: false, savedAt: new Date(savedAt) });
        this.syncedAt = new Date(savedAt).getTime();
        this.persistSeats(false);
        if (manual) this.notify.success('Mesa salva.', { description: 'Outro celular já continua daqui.' });
      },
      error: error => {
        this.analytics.track('mesa_salva', { resultado: 'erro', origem: manual ? 'botao' : 'auto' });
        this.dirty = true;
        this.saveStatus.update(status => ({ ...status, saving: false, failed: true }));
        if (!manual) return;
        if (isOffline(error)) {
          // Mesmo id: tocar Salvar de novo sem rede não empilha o aviso.
          this.notify.warning('Sem conexão. A mesa está guardada neste celular e vai para o servidor quando a rede voltar.', {
            id: 'salvar-sem-rede',
          });
          return;
        }
        this.notify.apiError(error, { fallback: 'Não consegui salvar a mesa.' });
      },
    });
  }

  ngOnDestroy(): void {
    if (this.autosave) clearInterval(this.autosave);
    this.settledSub?.unsubscribe();
    this.finishQueue.watch(null);
    if (isPlatformBrowser(this.platformId)) window.removeEventListener('online', this.onOnline);
  }

  /** Vida inicial da mesa: o que a tela de nova partida escolheu, ou 40. */
  private startingLife(): number {
    if (!isPlatformBrowser(this.platformId)) return STARTING_LIFE;
    const raw = Number(localStorage.getItem(STARTING_LIFE_KEY));
    return Number.isFinite(raw) && raw > 0 ? raw : STARTING_LIFE;
  }

  private getStoredSeats(matchId: number): StoredSeats | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    try {
      const raw = localStorage.getItem(SEATS_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      // Assentos de outra partida não valem para esta.
      if (!parsed || parsed.matchId !== matchId || !Array.isArray(parsed.seats)) return null;
      return parsed as StoredSeats;
    } catch {
      return null;
    }
  }

  /** Guarda a mesa neste celular. `changed` marca que o servidor ficou para trás. */
  private persistSeats(changed = true): void {
    if (!isPlatformBrowser(this.platformId) || this.matchId === null) return;
    if (changed) this.dirty = true;
    const payload: StoredSeats = {
      matchId: this.matchId,
      // Só marcar o salvamento não muda a hora em que a mesa mudou.
      updatedAt: changed ? Date.now() : this.getStoredSeats(this.matchId)?.updatedAt ?? Date.now(),
      syncedAt: this.syncedAt,
      turn: this.turn(),
      seats: this.players().map(p => ({
        userId: p.userId,
        seatColor: p.seatColor,
        life: p.life,
        poison: p.poison,
        counters: p.counters,
        commanderDamage: p.commanderDamage,
      })),
    };
    localStorage.setItem(SEATS_KEY, JSON.stringify(payload));
  }

  protected onLifeChange(event: { id: number; delta: number }): void {
    const seats = this.players();
    const seat = seats.findIndex(p => p.id === event.id);
    const before = seats[seat]?.life;

    this.players.update(players =>
      players.map(p => (p.id === event.id ? { ...p, life: p.life + event.delta } : p)),
    );

    this.persistSeats();
    if (seat >= 0 && before !== undefined) this.trackLife(seat, before, before + event.delta, event.delta);
  }

  /**
   * Medição da mesa: o assento vai como posição (0, 1, 2…), nunca como quem
   * está nele. A taxa de correção sai de ajustes opostos no mesmo assento em
   * até 3 s; eliminar e reviver marcam a vida cruzando o zero.
   */
  private trackLife(seat: number, before: number, after: number, delta: number): void {
    const jogadores = this.players().length;
    this.analytics.track('vida_ajustada', { assento: seat, delta, jogadores });
    if (before > 0 && after <= 0) this.analytics.track('jogador_eliminado', { assento: seat, jogadores });
    else if (before <= 0 && after > 0) this.analytics.track('jogador_revivido', { assento: seat, jogadores });
  }

  protected updatePoison(id: number, delta: number): void {
    this.players.update(players =>
      players.map(p => (p.id === id ? { ...p, poison: Math.max(0, p.poison + delta) } : p)),
    );

    this.persistSeats();
  }

  /** Passa (ou corrige) o turno da mesa; nunca abaixo do 1º. */
  protected changeTurn(delta: number): void {
    const next = Math.max(1, this.turn() + delta);
    if (next === this.turn()) return;
    this.turn.set(next);
    this.persistSeats();
  }

  /**
   * Dano de comandante em `victimId` vindo do comandante de `sourceId`. É dano
   * normal: o que entra no acumulado sai da vida, e o −1 devolve o ponto.
   */
  protected applyCommanderHit(victimId: number, sourceId: number, delta: number): void {
    const victim = this.players().find(p => p.id === victimId);
    if (!victim) return;
    const { damage, applied } = applyCommanderDamage(victim.commanderDamage, sourceId, delta);
    if (applied === 0) return;

    this.players.update(players =>
      players.map(p => (p.id === victimId ? { ...p, commanderDamage: damage, life: p.life - applied } : p)),
    );
    this.persistSeats();

    // O aviso no assento sai quando a rosca fechar: soma os toques do par.
    const key = `${victimId}:${sourceId}`;
    const pending = this.pendingHits.get(key);
    this.pendingHits.set(key, { victimId, sourceId, amount: (pending?.amount ?? 0) + applied });
  }

  /**
   * Mesa nova: dano de comandante lançado no próprio assento da vítima. Mesma
   * regra da rosca (o acumulado e a vida andam juntos), mas sem esperar a rosca
   * fechar: o assento já mostrou a variação.
   */
  protected onSeatCommander(event: { victimId: number; sourceId: number; delta: number }): void {
    const seats = this.players();
    const index = seats.findIndex(p => p.id === event.victimId);
    const victim = seats[index];
    if (!victim) return;
    const { damage, applied } = applyCommanderDamage(victim.commanderDamage, event.sourceId, event.delta);
    if (applied === 0) return;

    this.players.update(players =>
      players.map(p => (p.id === event.victimId ? { ...p, commanderDamage: damage, life: p.life - applied } : p)),
    );
    this.persistSeats();
    this.trackLife(index, victim.life, victim.life - applied, -applied);
  }

  /** "Voltar ao jogo": 1 de vida, e veneno/comandante abaixo do letal (ver revived). */
  protected onRevive(id: number): void {
    const seats = this.players();
    const index = seats.findIndex(p => p.id === id);
    const seat = seats[index];
    if (!seat) return;
    const back = revived({ life: seat.life, poison: seat.poison, commanderDamage: seat.commanderDamage });

    this.players.update(players => players.map(p => (p.id === id ? { ...p, ...back } : p)));
    this.persistSeats();
    if (back.life !== seat.life) this.trackLife(index, seat.life, back.life, back.life - seat.life);
  }

  /** Entrega à mesa o que foi lançado com a rosca aberta (o saldo de cada par). */
  private releaseCommanderHits(): void {
    const hits = [...this.pendingHits.values()].filter(hit => hit.amount !== 0);
    this.pendingHits.clear();
    if (hits.length > 0) this.commanderHits.set({ seq: ++this.hitSeq, hits });
  }

  /** Toque de ± num assento cujo contador ativo não é a vida. */
  protected onCounterChange(event: { id: number; kind: 'poison' | CounterType; delta: number }): void {
    if (event.kind === 'poison') {
      this.updatePoison(event.id, event.delta);
      return;
    }
    this.updateCounter(event.id, event.kind, event.delta);
  }

  protected updateCounter(id: number, type: CounterType, delta: number): void {
    this.players.update(players =>
      players.map(p =>
        p.id === id
          ? { ...p, counters: { ...p.counters, [type]: Math.max(0, p.counters[type] + delta) } }
          : p,
      ),
    );
    this.persistSeats();
  }

  /** Cicla a cor do assento entre os 6 tokens de mana — repetição permitida. */
  protected cycleSeatColor(id: number): void {
    this.players.update(players =>
      players.map(p => {
        if (p.id !== id) return p;
        const next =
          SEAT_COLOR_ORDER[(SEAT_COLOR_ORDER.indexOf(p.seatColor) + 1) % SEAT_COLOR_ORDER.length]!;
        return { ...p, seatColor: next };
      }),
    );
    this.persistSeats();
  }

  protected startArranging(): void {
    this.pickedSeatId.set(null);
    this.arranging.set(true);
  }

  protected stopArranging(): void {
    this.arranging.set(false);
    this.pickedSeatId.set(null);
  }

  /** Primeiro toque escolhe o assento, o segundo troca os dois de lugar. */
  protected onSeatPick(id: number): void {
    const picked = this.pickedSeatId();

    if (picked === null || picked === id) {
      this.pickedSeatId.set(picked === id ? null : id);
      return;
    }

    this.withSeatSwapTransition(picked, id, () => {
      this.players.update(list => {
        const from = list.findIndex(p => p.id === picked);
        const to = list.findIndex(p => p.id === id);
        const first = list[from];
        const second = list[to];
        if (!first || !second) return list;

        const next = [...list];
        next[from] = second;
        next[to] = first;
        return next;
      });
      this.pickedSeatId.set(null);
    });
    this.persistSeats();
  }

  /**
   * Troca de lugar com View Transition: cada assento desliza até o lugar do
   * outro, em vez de os dois se teletransportarem. Só os dois assentos ganham
   * nome de transição; a classe `seat-swap` no <html> desliga o fade de tela
   * inteira que a navegação usa (styles.css). Sem suporte ou com movimento
   * reduzido, a troca é instantânea como antes.
   */
  private withSeatSwapTransition(first: number, second: number, apply: () => void): void {
    const doc = this.document;
    const canAnimate =
      typeof doc.startViewTransition === 'function' &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canAnimate) {
      apply();
      return;
    }

    // O @for usa track pelo id do jogador: o nó é movido, não recriado, então
    // o nome vai junto com o assento para o lugar novo.
    const seats = [first, second].map(id =>
      doc.querySelector<HTMLElement>(`[data-seat-id="${id}"]`),
    );
    seats.forEach((el, i) => el?.style.setProperty('view-transition-name', `seat-swap-${i}`));
    doc.documentElement.classList.add('seat-swap');

    const transition = doc.startViewTransition(() => {
      apply();
      // Zoneless: a vista nova precisa estar no DOM antes da captura do estado novo.
      this.appRef.tick();
    });
    transition.finished.finally(() => {
      seats.forEach(el => el?.style.removeProperty('view-transition-name'));
      doc.documentElement.classList.remove('seat-swap');
    });
  }

  /** Reinicia a mesa na vida inicial: zera veneno, contadores, dano de comandante e turno. */
  protected setAllLife(value: number): void {
    const reset = restartSeats(this.players(), value);
    this.players.set(reset.seats);
    this.turn.set(reset.turn);
    this.persistSeats();
    this.notify.info(`Vidas reiniciadas em ${value}.`, {
      description: 'Veneno, contadores e dano de comandante zerados; turno 1.',
    });
  }

  /** Despacha o comando escolhido na rosca da mesa. */
  protected onCommand(command: TableCommand, dialog: HlmDialog): void {
    switch (command.kind) {
      case 'reset-life':
        this.setAllLife(this.startingLife());
        this.closeMenu();
        return;
      case 'restart':
        this.closeMenu();
        this.restartAsk.set(restartCopy(this.startingLife()));
        return;
      case 'cycle-color':
        // Fica na vista de Cores: dá para trocar vários assentos em sequência.
        this.cycleSeatColor(command.seatId);
        return;
      case 'roll':
        this.diceResult.set({ value: this.roll(command.die), seq: ++this.diceSeq });
        return;
      case 'clear-roll':
        this.diceResult.set(null);
        return;
      case 'turn':
        this.changeTurn(command.delta);
        return;
      case 'turn-reset':
        this.changeTurn(1 - this.turn());
        return;
      case 'commander-damage':
        // Fica no anel −/+: um golpe de 7 são sete toques seguidos.
        this.applyCommanderHit(command.victimId, command.sourceId, command.delta);
        return;
      case 'arrange':
        this.closeMenu();
        this.startArranging();
        return;
      case 'finish':
        this.closeMenu();
        if (this.mesa.ligada()) this.startEnding();
        else this.openEndDialog(dialog);
        return;
      case 'save':
        this.saveTable(true);
        return;
      case 'gestures':
        this.closeMenu();
        this.gesturesOpen.set(true);
        return;
    }
  }

  /** Resposta da confirmação de recomeçar. */
  protected resolveRestart(confirm: boolean): void {
    if (this.restarting()) return;
    if (!confirm) {
      this.restartAsk.set(null);
      return;
    }
    this.restartMatch();
  }

  /**
   * Recomeçar (decisão de Guilherme na inspeção): a partida atual fecha sem
   * vencedor, o que a descarta, e uma nova começa com os mesmos jogadores e
   * decks, na mesma ordem e cores, com o relógio do zero. Precisa de rede: sem
   * ela nada muda e a partida continua.
   */
  private restartMatch(): void {
    const matchId = this.matchId;
    if (matchId === null) return;
    const seats = this.players();
    const decks = new Map((this.getSnapshot(matchId)?.playersConnection ?? []).map(mp => [mp.user.id, mp.deck?.id]));
    const missing = seats.find(seat => !decks.get(seat.userId));
    if (missing) {
      this.restartAsk.set(null);
      this.notify.warning(`Não dá para recomeçar: o deck de ${missing.name} não existe mais.`, {
        description: 'Encerre esta partida e comece uma nova pela tela de nova partida.',
      });
      return;
    }

    const finish: FinishMatchPayload = {
      matchTimeInMinutes: this.getElapsedMinutes(),
      table: toTableState(seats, this.startingLife(), this.turn()),
    };
    const create: CreateMatchPayload = {
      isFun: this.getSnapshot(matchId)?.isFun ?? false,
      players: seats.map(seat => ({ userId: seat.userId, deckId: decks.get(seat.userId)! })),
    };
    let discarded = false;
    this.restarting.set(true);
    this.matchService.finishMatch(matchId, finish).pipe(
      timeout(FINISH_TIMEOUT_MS),
      tap(() => (discarded = true)),
      switchMap(() => this.matchService.startMatch(create).pipe(timeout(FINISH_TIMEOUT_MS))),
    ).subscribe({
      next: ({ matchId: next }) => {
        const reset = restartSeats(seats, this.startingLife());
        const now = Date.now();
        localStorage.removeItem(SNAPSHOT_KEY);
        localStorage.setItem('matchId', String(next));
        localStorage.setItem('match-start', String(now));
        this.matchId = next;
        this.syncedAt = undefined;
        this.finishQueue.watch(next);
        this.players.set(reset.seats);
        this.turn.set(reset.turn);
        this.startedAt.set(now);
        this.saveStatus.set({ saving: false, failed: false, savedAt: null });
        this.persistSeats();
        this.restarting.set(false);
        this.restartAsk.set(null);
        this.analytics.track('partida_iniciada', { jogadores: seats.length, quatro_fun: !!create.isFun });
        this.notify.success('Nova partida começou.', { description: 'Mesmos jogadores e decks. A anterior foi descartada.' });
        // Relê a partida nova: o retrato (nomes, comandantes, decks) é dela.
        this.load();
      },
      error: (error) => {
        this.restarting.set(false);
        this.restartAsk.set(null);
        if (discarded) {
          // A anterior já fechou: a mesa não tem mais partida aberta.
          this.clearMatchKeys();
          this.notify.apiError(error, { fallback: 'A partida foi descartada, mas a nova não começou. Comece pela tela de nova partida.' });
          this.router.navigate(['/play']);
          return;
        }
        if (isOffline(finishFailure(error))) {
          this.notify.warning('Sem conexão. Recomeçar precisa de rede.', { description: 'A partida continua como estava.' });
          return;
        }
        this.notify.apiError(error, { fallback: 'Não foi possível recomeçar a partida.' });
      },
    });
  }

  /** Fecha o painel Gestos: Entendi, toque no véu ou Escape. */
  protected closeGestures(): void {
    this.gesturesOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.gesturesOpen()) this.closeGestures();
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
    this.diceResult.set(null);
    this.releaseCommanderHits();
  }

  private roll(id: string): string {
    switch (id) {
      case 'd20':
        return String(1 + Math.floor(Math.random() * 20));
      case 'd6':
        return String(1 + Math.floor(Math.random() * 6));
      case 'coin':
        return Math.random() < 0.5 ? 'Cara' : 'Coroa';
      case 'first': {
        const seats = this.players();
        if (seats.length === 0) return '—';
        return seats[Math.floor(Math.random() * seats.length)]!.name;
      }
      default:
        return '—';
    }
  }

  /** Mesa nova: ninguém vem marcado; cada assento no jogo pergunta "Venceu?". */
  protected startEnding(): void {
    if (this.loading() || this.players().length === 0) return;
    this.ending.set({ picked: null, noWinner: false });
  }

  protected pickWinner(seatId: number | null): void {
    if (this.finishing()) return;
    this.ending.update(end => (end ? { ...end, picked: seatId } : end));
  }

  protected askNoWinner(ask: boolean): void {
    if (this.finishing()) return;
    this.ending.update(end => (end ? { ...end, noWinner: ask, picked: null } : end));
  }

  protected leaveEnding(): void {
    if (!this.finishing()) this.ending.set(null);
  }

  /**
   * Mesa nova: grava o encerramento. Com assento, a vitória dele; sem, a
   * partida fecha fora do ranking (a API aceita sem winnerId desde a fase 2).
   */
  protected finishAtSeat(seatId: number | null): void {
    if (this.matchId === null || this.finishing()) return;
    const winner = seatId === null ? undefined : this.players().find(p => p.id === seatId);
    if (seatId !== null && !winner) return;
    this.finishing.set(true);
    const payload: FinishMatchPayload = {
      ...(winner ? { winnerId: winner.userId } : {}),
      matchTimeInMinutes: this.getElapsedMinutes(),
      table: toTableState(this.players(), this.startingLife(), this.turn()),
    };
    const userId = Number(localStorage.getItem('user-id'));

    this.matchService.finishMatch(this.matchId, payload).pipe(timeout(FINISH_TIMEOUT_MS)).subscribe({
      next: () => {
        this.analytics.track('partida_encerrada', {
          jogadores: this.players().length,
          minutos: this.getElapsedMinutes(),
          resultado: winner ? 'vencedor' : 'sem_vencedor',
        });
        this.notify.success(
          winner
            ? `Vitória de ${winner.name} registrada.`
            : 'Partida descartada. Ela não entra no histórico nem no ranking.',
        );
        this.clearMatchKeys();
        this.ending.set(null);
        this.crownedSeatId.set(winner?.id ?? null);
        setTimeout(() => this.router.navigate(['/dashboard']), winner ? CROWN_MS : 0);
      },
      error: (error) => {
        if (this.finishFailed(error, payload, winner ?? null, userId)) {
          this.ending.set(null);
          return;
        }
        this.notify.apiError(error, { fallback: 'Não foi possível encerrar a partida.' });
        this.finishing.set(false);
      },
    });
  }

  /**
   * Falha que a mesa resolve sozinha. Sem rede (ou com a sessão vencida): o
   * encerramento vai para a fila, a mesa coroa e trava. Conflito: outro
   * celular já encerrou, e nada deste foi enviado. Devolve false para o resto.
   */
  private finishFailed(error: unknown, payload: FinishMatchPayload, winner: MatchSeat | null, userId: number): boolean {
    const failure = finishFailure(error);
    if (this.matchId === null) return false;
    const names = Object.fromEntries(this.players().map(p => [String(p.userId), p.name]));

    if (keepsInQueue(failure)) {
      this.finishQueue.enqueue({
        matchId: this.matchId,
        userId,
        payload,
        winnerName: winner?.name ?? null,
        names,
        queuedAt: Date.now(),
      });
      this.finishing.set(false);
      this.queuedFinish.set(true);
      this.crownedSeatId.set(winner?.id ?? null);
      this.notify.info(queuedNotice(winner?.name ?? null), { id: 'encerrar-sem-rede' });
      return true;
    }

    if (failure === 'conflict') {
      this.finishing.set(false);
      this.clearMatchKeys();
      this.leaveNotice.set({
        title: 'Outro celular já encerrou esta partida',
        body: `${closedResult(conflictWinner(error, names))} Nada deste celular foi enviado.`,
      });
      return true;
    }
    return false;
  }

  protected openEndDialog(dialog: HlmDialog): void {
    if (this.loading() || this.players().length === 0) return;
    // Sugestão: pré-seleciona quem tem mais vida; a escolha final é manual.
    this.selectedWinnerId.set(this.playersByLife()[0]!.userId);
    dialog.open();
  }

  protected onWinnerChange(value: unknown): void {
    this.selectedWinnerId.set(Number(value));
  }

  protected confirmFinish(dialog: HlmDialog): void {
    const winnerId = this.selectedWinnerId();
    if (this.matchId === null || winnerId === null || this.finishing()) return;

    const winner = this.players().find(p => p.userId === winnerId);
    this.finishing.set(true);
    const payload: FinishMatchPayload = {
      winnerId,
      matchTimeInMinutes: this.getElapsedMinutes(),
      table: toTableState(this.players(), this.startingLife(), this.turn()),
    };
    const userId = Number(localStorage.getItem('user-id'));

    this.matchService.finishMatch(this.matchId, payload).pipe(timeout(FINISH_TIMEOUT_MS)).subscribe({
      next: () => {
        this.analytics.track('partida_encerrada', {
          jogadores: this.players().length,
          minutos: this.getElapsedMinutes(),
          resultado: 'vencedor',
        });
        this.notify.success('Partida encerrada!', {
          description: `Vencedor: ${winner?.name ?? ''}.`
        });
        this.clearMatchKeys();
        dialog.close(null);
        // A batida do vencedor: a mesa acende o assento dele e só depois sai.
        // O dialog fecha em 200ms; o brilho toca por baixo do fim do fade.
        this.crownedSeatId.set(winner?.id ?? null);
        setTimeout(() => this.router.navigate(['/dashboard']), winner ? CROWN_MS : 0);
      },
      error: (error) => {
        if (this.finishFailed(error, payload, winner ?? null, userId)) {
          dialog.close(null);
          return;
        }
        this.notify.apiError(error, { fallback: 'Não foi possível encerrar a partida.' });
        this.finishing.set(false);
      }
    });
  }

  private getElapsedMinutes(): number {
    const start = Number(localStorage.getItem('match-start'));
    if (!start || isNaN(start)) return 0;
    return Math.max(0, Math.round((Date.now() - start) / 60000));
  }

  private clearMatchKeys(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    localStorage.removeItem('matchId');
    localStorage.removeItem('match-start');
    localStorage.removeItem(SEATS_KEY);
    localStorage.removeItem(STARTING_LIFE_KEY);
    localStorage.removeItem('players');
    localStorage.removeItem(SNAPSHOT_KEY);
  }
}
