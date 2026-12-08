import { afterRenderEffect, ChangeDetectionStrategy, Component, computed, effect, ElementRef, HostListener, inject, input, OnDestroy, output, signal, untracked } from '@angular/core';
import { visibleBadges } from './seat-badges';
import { MesaAssentoFlag } from '../mesa-assento.flag';
import { MesaLeituraFlag } from '../mesa-leitura.flag';
import { NgClass } from '@angular/common';
import { SeatColorCode, SeatPaint, paintSeats, seatPaint } from '../seat-colors';
import { SeatSlot, TapZone, gridRows, HubSide, hubSide, lifeFontSize, seatSlots } from './grid-layout';
import { TableHub } from './table-hub/table-hub';
import { CounterMap, CounterType } from '../counters';
import { CommanderDamage, DamageLevel, damageChips, isCommanderLethal } from '../commander-damage';
import { MTG_ICON_PATHS, MTG_ICON_VIEWBOX } from '../../../shared/icons/mtg-icons';
import { commanderArtUrl } from '../../../shared/match-utils';
import {
  FloatKind,
  FLOAT_WINDOW_MS,
  FLOAT_WINDOW_SEAT_MS,
  LifeFloat,
  markLeaving,
  removeFloat,
  undoFloat,
  undoStillValid,
  UNDONE_MS,
  upsertFloat,
} from './float-deltas';
import { applyCommanderDamage, COMMANDER_LETHAL } from '../commander-damage';
import { GestureOutput, HOLD_STEP, sideOf } from './seat-gesture';
import { commanderSources, flooredDelta, isCommanderMode, nextMode, SeatIdleTimers, SeatMode, SeatPointers, sameMode } from './seat-mode';
import { outCause, outReasonLabel, shortName } from './seat-out';
import {
  cycleCounter,
  SEAT_COUNTER_DEFS,
  SEAT_COUNTER_ORDER,
  SeatCounterKind,
  SWIPE_THRESHOLD,
  swipeTowardPlayer,
} from './seat-counters';

export interface SeatPlayer {
  id: number;
  name: string;
  life: number;
  seatColor: SeatColorCode;
  /** Marcadores de veneno; 10 ou mais eliminam o jogador. */
  poison?: number;
  /** Contadores extras (energia, experiência, tesouro, radiação). */
  counters?: CounterMap;
  /** Comandante da partida — a arte dele forra o assento. Ausente = placa lisa. */
  commander?: string | null;
  /** Dano de comandante recebido, por jogador de origem. */
  commanderDamage?: CommanderDamage;
}

export const POISON_LETHAL = 10;
/** Vida igual ou abaixo disso acende o anel de alerta no assento. */
export const LIFE_ALERT = 10;

interface SeatBadge {
  kind: SeatCounterKind;
  /** Path do ícone da família, para desenhar inline no chip. */
  iconPath: string;
  label: string;
  value: number;
  lethal: boolean;
}

/** Um chip por comandante que já bateu neste assento, na cor do assento de origem. */
interface CommanderChip {
  sourceId: number;
  value: number;
  level: DamageLevel;
  /** Canais RGB do assento de origem — o chip responde "quanto o Krenko já me deu?". */
  rgb: string;
  label: string;
}

interface SeatVM {
  player: SeatPlayer;
  slot: SeatSlot;
  transform: string;
  /** Camada de luz da cor do assento (halo, borda, sombra, glow, numeral). */
  paint: SeatPaint;
  /** Letra da cor — sempre visível: é o que separa dois assentos da mesma cor. */
  pip: string;
  /** Contador ativo do assento (vida por padrão; deslize troca). */
  kind: SeatCounterKind;
  kindIconPath: string;
  kindLabel: string;
  /** Valor do contador ativo, exibido no numeral grande. */
  value: number;
  /** Resumo dos outros contadores com valor (vida sempre entra quando não é a ativa). */
  badges: SeatBadge[];
  commanderChips: CommanderChip[];
  lifeMode: boolean;
  lethal: boolean;
  low: boolean;
  out: boolean;
  /** art_crop do comandante; null quando não há comandante ou a arte falhou. */
  artUrl: string | null;
  /** Gira a arte junto com o assento, a partir do centro da placa. */
  artTransform: string;
  /** Assento girado ±90°: a arte precisa das medidas trocadas para cobrir. */
  quarterTurn: boolean;
  /** Onde a ficha do centro encosta no cabeçalho (mesa nova). */
  hub: HubSide;
  /** Mesa centrada no assento (chave ligada); null com a chave desligada. */
  nova: NovaSeat | null;
}

/** O que o assento da mesa nova mostra e anuncia. */
interface NovaSeat {
  mode: SeatMode;
  /** Chave do modo para a variação: 'life', 'poison', 'cmd:3'. */
  modeKey: string;
  display: 'life' | 'counter' | 'commander' | 'out';
  /** Numeral grande: vida, o contador ou o dano daquele comandante. */
  value: number;
  /** Modo de contador: nome e ícone grandes. */
  title: string;
  iconPath: string;
  /** Mesa de 5 e 6: o nome do jogador sai do modo vida. */
  dense: boolean;
  commander: string;
  /** Cabeçalho do assento: o nome inteiro do comandante (na mesa de 5 e 6, em letra menor). */
  heading: string;
  /** Modo de comandante: o comandante de origem, de quem é e a arte dele. */
  source: { id: number; commander: string; heading: string; short: string; owner: string; artUrl: string | null; damage: number } | null;
  /** Fora: "Vida 0", "10 de veneno", "21 de Krenko". */
  outReason: string;
  /** Leitor de tela: o valor do modo, como no copy deck. */
  valueLabel: string;
  minusLabel: string;
  plusLabel: string;
  /** Ações do assento para quem não desliza (leitor de tela). */
  actions: { label: string; mode: SeatMode }[];
  /** Selos abaixo da vida: contadores acima de zero. */
  badges: SeatBadge[];
}

interface SwipeStart {
  seatId: number;
  x: number;
  y: number;
}

/**
 * Mesa de vidas em grade (2 colunas, 1–6 jogadores). Cada jogador lê o próprio
 * número na horizontal, girado para a lateral em que está sentado. Deslizar na
 * vertical (do ponto de vista do jogador) troca o contador ativo do assento.
 */
@Component({
  selector: 'app-life-grid',
  standalone: true,
  imports: [NgClass, TableHub],
  templateUrl: './life-grid.html',
  styleUrls: ['./life-grid.css', './float-deltas.css', './seat-nova.css', './seat-leitura.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-mesa]': "mesa.ligada() ? 'nova' : 'antiga'", '[class.leitura]': 'leitura.ligada()' },
})
export class LifeGrid implements OnDestroy {
  protected mesa = inject(MesaAssentoFlag);
  /** Pacote Mesa (leitura e acessibilidade): CSS novo só sob .leitura. */
  protected leitura = inject(MesaLeituraFlag);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  /**
   * Pacote Mesa: quantos selos cabem à mostra em cada assento (id → quantos);
   * sem entrada, todos. Medido no navegador depois de desenhar.
   */
  private badgeFit = signal<Record<number, number>>({});
  players = input.required<SeatPlayer[]>();
  /** Modo de troca de assentos: as zonas de vida dão lugar ao toque de seleção. */
  arranging = input(false);
  /** Assento já escolhido, aguardando o par para trocar. */
  pickedId = input<number | null>(null);
  /** Turno da mesa, mostrado na moeda do centro. */
  turn = input(1);
  /** O último salvamento no servidor falhou: ponto de "não salvo" na moeda. */
  unsaved = input(false);
  /** Vencedor recém-confirmado: a mesa acende o assento dele antes de sair. */
  winnerId = input<number | null>(null);
  /**
   * Golpes de comandante lançados pela rosca, entregues quando ela fecha (com
   * ela aberta o véu cobre a mesa e o aviso passaria sem ser visto). `seq`
   * muda a cada entrega, então o mesmo golpe repetido também acende.
   */
  commanderHits = input<CommanderHitBatch | null>(null);

  lifeChange = output<{ id: number; delta: number }>();
  counterChange = output<{ id: number; kind: 'poison' | CounterType; delta: number }>();
  menu = output<void>();
  turnPass = output<void>();
  pick = output<number>();
  /** Mesa nova: ±N de dano do comandante `sourceId` em `victimId` (o dano sai da vida). */
  commanderChange = output<{ victimId: number; sourceId: number; delta: number }>();
  /** Mesa nova: "Voltar ao jogo" no assento fora. */
  revive = output<number>();
  /**
   * Mesa nova, encerrando: a mesa escurece e cada assento no jogo pergunta
   * "Venceu?". `picked` é o assento com a confirmação aberta; `sending` trava
   * o segundo toque enquanto o servidor responde.
   */
  ending = input<{ picked: number | null; sending: boolean } | null>(null);
  /** Toque num assento ("Venceu?") ou "Outro assento" (null). */
  endPick = output<number | null>();
  /** "Confirmar vitória" no assento escolhido. */
  endConfirm = output<number>();

  /** Mesa nova: modo de cada assento (ausente = vida). Um modo aberto não sobrevive à recarga. */
  private seatModes = signal<Record<number, SeatMode>>({});
  /** Mesa nova: região viva do leitor de tela. */
  protected announcement = signal('');
  /** Assento que deu o tranco (deslize de lado sem comandante de origem, contador no 0). */
  protected bumped = signal<number | null>(null);
  private bumpTimer: ReturnType<typeof setTimeout> | null = null;
  private pointers = new SeatPointers((seatId, out) => this.onGesture(seatId, out));
  private idle = new SeatIdleTimers(seatId => this.backToLife(seatId));

  /** Contador ativo por assento; ausente = vida. Estado só de apresentação. */
  private modes = signal<Record<number, SeatCounterKind>>({});

  /** Deltas flutuantes agregados (§2.1), ancorados ao lado do numeral. */
  protected floats = signal<LifeFloat[]>([]);
  private floatSeq = 0;
  /** Um timer por assento e tipo de aviso: `${seatId}:${kind}`. */
  private floatTimers = new Map<string, ReturnType<typeof setTimeout>>();
  /**
   * A escada de entrada só vive enquanto a mesa nasce. Na troca de lugares o
   * Angular move os nós, e mover reinicia a animação de uma classe que ficou
   * (o `animate.enter` também a recoloca): a entrada tocaria de novo no meio
   * da View Transition. 600ms cobrem a escada inteira (140ms + 200ms).
   */
  protected entering = signal(true);
  private enterTimer = setTimeout(() => this.entering.set(false), 600);

  /**
   * Assentos cuja art_crop não carregou — nome que a Scryfall não achou pelo
   * fuzzy devolve 404. O assento volta a ser placa lisa, sem imagem quebrada.
   */
  private artFailed = signal<ReadonlySet<number>>(new Set());

  private swipeStart: SwipeStart | null = null;
  /** Um deslize consome o clique que o navegador dispara logo depois. */
  private swallowTapSeatId: number | null = null;

  protected readonly iconViewBox = MTG_ICON_VIEWBOX;
  protected readonly swordPath = MTG_ICON_PATHS.commander;

  constructor() {
    // Pacote Mesa: mede os selos depois de cada desenho; só escreve se mudar.
    afterRenderEffect(() => {
      if (!this.leitura.ligada()) return;
      this.seats();
      this.badgeFit();
      this.measureBadges();
    });

    // Cada entrega vira dois avisos: o golpe em quem levou e em quem bateu.
    effect(() => {
      const batch = this.commanderHits();
      if (!batch) return;
      untracked(() => {
        for (const hit of batch.hits) {
          this.pushFloat(hit.victimId, -hit.amount, 'cmd-taken');
          this.pushFloat(hit.sourceId, hit.amount, 'cmd-dealt');
        }
      });
    });
  }

  protected rowsTemplate = computed(() => `repeat(${gridRows(this.players().length)}, minmax(0, 1fr))`);
  protected lifeSize = computed(() => lifeFontSize(this.players().length));

  /**
   * Brilho de fundo da mesa: as duas primeiras cores de assento, uma em cada
   * canto oposto. Dá direção de luz ao fundo sem inventar cor nova.
   */
  protected ambient = computed(() => {
    const codes = this.players().map(p => p.seatColor);
    const first = codes[0] ?? 'U';
    const second = codes[1] ?? codes[0] ?? 'R';
    return { first: seatPaint(first).rgb, second: seatPaint(second).rgb };
  });

  protected seats = computed<SeatVM[]>(() => {
    const players = this.players();
    const slots = seatSlots(players.length);
    const paints = paintSeats(players.map(p => p.seatColor));
    const modes = this.modes();
    const artFailed = this.artFailed();
    const sources = new Map(players.map((p, i) => [p.id, { name: p.name, commander: p.commander, rgb: paints[i]!.rgb }]));
    const nova = this.mesa.ligada();
    const seatModes = this.seatModes();
    const outFlags = players.map(p => ({ id: p.id, out: outCause(p) !== null }));

    return players.map((player, i) => {
      const slot = slots[i]!;
      const paint = paints[i]!;
      const poison = player.poison ?? 0;
      const kind = modes[player.id] ?? 'life';
      const def = SEAT_COUNTER_DEFS[kind];
      const value = this.counterValue(player, kind);

      return {
        player,
        slot,
        transform: `rotate(${slot.rotation}deg)`,
        paint,
        pip: player.seatColor,
        kind,
        kindIconPath: MTG_ICON_PATHS[def.icon],
        kindLabel: def.label,
        value,
        badges: this.buildBadges(player, kind),
        commanderChips: damageChips(player.commanderDamage).flatMap(chip => {
          const source = sources.get(chip.sourceId);
          if (!source) return [];
          const who = source.commander || source.name;
          return [{ ...chip, rgb: source.rgb, label: `${chip.value} de dano de comandante de ${who}` }];
        }),
        lifeMode: kind === 'life',
        lethal: kind === 'poison' && poison >= POISON_LETHAL,
        low: player.life > 0 && player.life <= LIFE_ALERT,
        out: player.life <= 0 || poison >= POISON_LETHAL || isCommanderLethal(player.commanderDamage),
        artUrl: artFailed.has(player.id) ? null : commanderArtUrl(player.commander),
        artTransform: `translate(-50%, -50%) rotate(${slot.rotation}deg)`,
        quarterTurn: Math.abs(slot.rotation) === 90,
        hub: hubSide(slot, players.length),
        nova: nova ? this.novaSeat(player, seatModes[player.id] ?? 'life', players, sources, outFlags) : null,
      };
    });
  });

  /** Pacote Mesa: selos à mostra no assento; com a chave desligada, todos. */
  protected fitOf(seatId: number, total: number): number {
    if (!this.leitura.ligada()) return total;
    return Math.min(this.badgeFit()[seatId] ?? total, total);
  }

  /** Pacote Mesa: comprimento do numeral para encolher ("4", "3n" = negativo de 3 caracteres). */
  protected numLen(value: number): string | null {
    if (!this.leitura.ligada()) return null;
    const len = Math.min(String(value).length, 5);
    return value < 0 ? `${len}n` : String(len);
  }

  @HostListener('window:resize')
  protected onResize(): void {
    if (this.leitura.ligada()) this.measureBadges();
  }

  /**
   * Conta, em cada assento, quantos selos cabem em até 2 linhas (ou 1, se a
   * faixa de baixo da placa não tiver altura para 2). As medidas são do
   * layout, sem o giro do assento (offsetWidth/offsetTop).
   */
  private measureBadges(): void {
    const next: Record<number, number> = {};
    for (const row of this.host.nativeElement.querySelectorAll<HTMLElement>('.nv-badges[data-seat]')) {
      const badges = [...row.querySelectorAll<HTMLElement>('.nv-badge:not(.more)')];
      if (badges.length === 0) continue;
      const css = getComputedStyle(row);
      const gap = parseFloat(css.columnGap) || 8;
      const rowGap = parseFloat(css.rowGap) || 4;
      const height = badges[0]!.offsetHeight;
      const frame = row.parentElement!;
      const room = frame.clientHeight - parseFloat(getComputedStyle(frame).paddingBottom) - row.offsetTop;
      const lines = Math.max(1, Math.min(2, Math.floor((room + rowGap) / (height + rowGap))));
      const more = row.querySelector<HTMLElement>('.nv-badge.more');
      const shown = visibleBadges({
        widths: badges.map(b => b.offsetWidth),
        available: row.clientWidth,
        lines,
        gap,
        moreWidth: more?.offsetWidth ?? height * 1.9,
      });
      if (shown < badges.length) next[Number(row.dataset['seat'])] = shown;
    }
    const current = this.badgeFit();
    const same = Object.keys(next).length === Object.keys(current).length
      && Object.entries(next).every(([id, n]) => current[Number(id)] === n);
    if (!same) this.badgeFit.set(next);
  }

  ngOnDestroy(): void {
    this.pointers.dispose();
    this.idle.dispose();
    if (this.bumpTimer) clearTimeout(this.bumpTimer);
    clearTimeout(this.enterTimer);
    for (const timer of this.floatTimers.values()) clearTimeout(timer);
    this.floatTimers.clear();
  }

  protected change(id: number, delta: number): void {
    if (this.swallowTapSeatId === id) {
      this.swallowTapSeatId = null;
      return;
    }

    const kind = this.kindFor(id);
    if (kind === 'life') {
      this.lifeChange.emit({ id, delta });
      this.pushFloat(id, delta);
      return;
    }

    // Contadores têm piso 0: toque que não muda nada não emite nem anima.
    const player = this.players().find(p => p.id === id);
    if (!player) return;
    const current = this.counterValue(player, kind);
    const effective = flooredDelta(current, delta);
    if (effective === 0) return;

    this.counterChange.emit({ id, kind, delta });
    this.pushFloat(id, effective);
  }

  protected setKind(id: number, kind: SeatCounterKind): void {
    this.closeFloat(id);
    this.modes.update(modes => ({ ...modes, [id]: kind }));
  }

  protected onPointerDown(event: PointerEvent, seat: SeatVM): void {
    if (this.arranging()) return;
    this.swipeStart = { seatId: seat.player.id, x: event.clientX, y: event.clientY };
  }

  protected onPointerUp(event: PointerEvent, seat: SeatVM): void {
    const start = this.swipeStart;
    this.swipeStart = null;
    if (!start || start.seatId !== seat.player.id || this.arranging()) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const toward = swipeTowardPlayer(seat.slot.orientation, dx, dy);
    const across = seat.slot.orientation === 'left' || seat.slot.orientation === 'right' ? dy : dx;

    // Só vale como troca se o gesto for claramente no eixo do ciclo.
    if (Math.abs(toward) < SWIPE_THRESHOLD || Math.abs(toward) < Math.abs(across)) return;

    this.setKind(seat.player.id, cycleCounter(seat.kind, toward > 0 ? 1 : -1));
    this.swallowTapSeatId = seat.player.id;
    setTimeout(() => {
      if (this.swallowTapSeatId === seat.player.id) this.swallowTapSeatId = null;
    }, 300);
  }

  // ─── Mesa centrada no assento (chave ligada) ──────────────────────────────

  private novaSeat(
    player: SeatPlayer,
    stored: SeatMode,
    players: readonly SeatPlayer[],
    sources: Map<number, { name: string; commander?: string | null; rgb: string }>,
    outFlags: { id: number; out: boolean }[],
  ): NovaSeat {
    const cause = outCause(player);
    const ring = commanderSources(outFlags, player.id);
    // Comandante de origem que ficou fora não segura o modo aberto.
    const mode: SeatMode = isCommanderMode(stored) && !ring.includes(stored.source) ? 'life' : stored;
    const commander = shortName(player.commander, player.name);
    const name = player.name;
    const damage = player.commanderDamage ?? {};

    let source: NovaSeat['source'] = null;
    if (isCommanderMode(mode)) {
      const s = sources.get(mode.source);
      source = {
        id: mode.source,
        commander: s?.commander || s?.name || '',
        heading: s?.commander || s?.name || '',
        short: shortName(s?.commander, s?.name ?? ''),
        owner: s?.name ?? '',
        artUrl: commanderArtUrl(s?.commander),
        damage: damage[mode.source] ?? 0,
      };
    }

    const display: NovaSeat['display'] = cause ? 'out' : source ? 'commander' : mode === 'life' ? 'life' : 'counter';

    let valueLabel: string;
    let minusLabel: string;
    let plusLabel: string;
    if (source) {
      valueLabel = `Dano de ${source.short}, de ${source.owner}, em ${name}: ${source.damage} de ${COMMANDER_LETHAL}. ${name} tem ${player.life} de vida`;
      minusLabel = `Curar 1 de dano de ${source.short} em ${name}`;
      plusLabel = `Somar 1 de dano de ${source.short} em ${name}`;
    } else if (mode === 'life' || isCommanderMode(mode)) {
      valueLabel = `${commander}, de ${name}: ${player.life} de vida`;
      minusLabel = 'Tirar 1 de vida';
      plusLabel = 'Somar 1 de vida';
    } else {
      const label = SEAT_COUNTER_DEFS[mode].label;
      valueLabel = `${label} de ${name}: ${this.counterValue(player, mode)}. Volta para vida em 8 segundos sem toque`;
      minusLabel = `Tirar 1 de ${label.toLowerCase()}`;
      plusLabel = `Somar 1 de ${label.toLowerCase()}`;
    }

    const actions: NovaSeat['actions'] = [];
    if (mode !== 'life') actions.push({ label: `Mostrar vida de ${name}`, mode: 'life' });
    for (const kind of SEAT_COUNTER_ORDER) {
      if (kind === 'life' || kind === mode) continue;
      actions.push({ label: `Mostrar ${SEAT_COUNTER_DEFS[kind].label.toLowerCase()} de ${name}`, mode: kind });
    }
    for (const id of ring) {
      if (isCommanderMode(mode) && mode.source === id) continue;
      const s = sources.get(id);
      actions.push({ label: `Dano de ${shortName(s?.commander, s?.name ?? '')} em ${name}`, mode: { source: id } });
    }

    return {
      mode,
      modeKey: isCommanderMode(mode) ? `cmd:${mode.source}` : mode,
      display,
      dense: players.length >= 5,
      value: source ? source.damage : this.counterValue(player, mode as SeatCounterKind),
      title: isCommanderMode(mode) ? '' : SEAT_COUNTER_DEFS[mode].label,
      iconPath: isCommanderMode(mode) ? this.swordPath : MTG_ICON_PATHS[SEAT_COUNTER_DEFS[mode].icon],
      commander,
      heading: player.commander || player.name,
      source,
      outReason: cause
        ? outReasonLabel(cause, player, id => sources.get(id)?.commander || sources.get(id)?.name || '')
        : '',
      valueLabel,
      minusLabel,
      plusLabel,
      actions,
      // Selos: os contadores acima de zero (a vida é o numeral grande).
      badges: this.buildBadges(player, 'life'),
    };
  }

  protected onSeatPointerDown(event: PointerEvent, seat: SeatVM): void {
    if (this.arranging() || this.ending() || !seat.nova) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const el = event.currentTarget as HTMLElement;
    // Captura: o deslize continua sendo deste assento mesmo se o dedo sair dele.
    try {
      el.setPointerCapture(event.pointerId);
    } catch {
      // Ponteiro sintético (sem dedo real) não tem captura; segue sem ela.
    }
    const side = sideOf(seat.slot.orientation, el.getBoundingClientRect(), event.clientX, event.clientY);
    this.pointers.down(event.pointerId, seat.player.id, seat.slot.orientation, side, event.clientX, event.clientY);
    if (seat.nova.mode !== 'life') this.idle.touch(seat.player.id);
  }

  protected onSeatPointerMove(event: PointerEvent): void {
    this.pointers.move(event.pointerId, event.clientX, event.clientY);
  }

  protected onSeatPointerUp(event: PointerEvent): void {
    this.pointers.up(event.pointerId, event.clientX, event.clientY);
  }

  protected onSeatPointerCancel(event: PointerEvent): void {
    this.pointers.cancel(event.pointerId);
  }

  /** O que a máquina de gesto decidiu para um assento. */
  private onGesture(seatId: number, out: Exclude<GestureOutput, null>): void {
    const seat = this.seats().find(s => s.player.id === seatId);
    if (!seat?.nova || seat.nova.display === 'out' || this.arranging()) return;
    switch (out.kind) {
      case 'tap':
        this.adjust(seat, out.side);
        return;
      case 'hold-step':
        this.adjust(seat, out.side * HOLD_STEP);
        return;
      case 'mode': {
        const ring = commanderSources(
          this.players().map(p => ({ id: p.id, out: outCause(p) !== null })),
          seatId,
        );
        const next = nextMode(seat.nova.mode, out.axis, out.step, ring);
        if (sameMode(next, seat.nova.mode)) {
          this.bump(seatId);
          return;
        }
        this.setSeatMode(seatId, next);
        return;
      }
    }
  }

  /** Ação do assento pelo leitor de tela. */
  protected chooseMode(seatId: number, mode: SeatMode): void {
    this.setSeatMode(seatId, mode);
  }

  /**
   * −/+ pelo teclado ou leitor de tela. O dedo e o mouse passam pela máquina
   * de gesto; o clique que eles disparam (detail ≥ 1) é ignorado aqui.
   */
  protected keyAdjust(event: MouseEvent, seat: SeatVM, delta: number): void {
    if (event.detail !== 0) return;
    if (!seat.nova || seat.nova.display === 'out') return;
    this.adjust(seat, delta);
  }

  private setSeatMode(seatId: number, mode: SeatMode): void {
    // A variação aberta fecha: o número na tela passa a ser outro.
    this.floats.update(list =>
      list.map(f => (f.seatId === seatId && f.kind === 'life' && !f.leaving ? { ...f, leaving: true } : f)),
    );
    this.seatModes.update(modes => ({ ...modes, [seatId]: mode }));
    if (mode === 'life') this.idle.clear(seatId);
    else this.idle.touch(seatId);
    const seat = this.seats().find(s => s.player.id === seatId);
    if (seat?.nova) this.announce(seat.nova.valueLabel);
  }

  private backToLife(seatId: number): void {
    const player = this.players().find(p => p.id === seatId);
    this.setSeatMode(seatId, 'life');
    if (player) this.announce(`${player.name}: ${player.life} de vida`);
  }

  /** ±N no modo do assento. Vida e contador param no 0; dano não fica negativo. */
  private adjust(seat: SeatVM, delta: number): void {
    const nova = seat.nova!;
    const player = this.players().find(p => p.id === seat.player.id) ?? seat.player;
    const id = player.id;
    if (nova.mode !== 'life') this.idle.touch(id);

    if (isCommanderMode(nova.mode)) {
      const sourceId = nova.mode.source;
      const before = player.commanderDamage?.[sourceId] ?? 0;
      const { applied } = applyCommanderDamage(player.commanderDamage ?? {}, sourceId, delta);
      if (applied === 0) {
        this.bump(id);
        return;
      }
      this.commanderChange.emit({ victimId: id, sourceId, delta: applied });
      this.pushFloat(id, applied, 'life', { mode: nova.modeKey, before });
      this.announce(
        `Dano de ${nova.source?.short ?? ''}, de ${nova.source?.owner ?? ''}, em ${player.name}: ${before + applied} de ${COMMANDER_LETHAL}. ${player.name} tem ${player.life - applied} de vida`,
      );
      return;
    }

    const kind = nova.mode;
    const current = this.counterValue(player, kind);
    // Vida pode ficar negativa (decisão de Guilherme na inspeção); contadores param no 0.
    const effective = kind === 'life' ? delta : flooredDelta(current, delta);
    if (effective === 0) {
      this.bump(id);
      return;
    }
    if (kind === 'life') this.lifeChange.emit({ id, delta: effective });
    else this.counterChange.emit({ id, kind, delta: effective });
    this.pushFloat(id, effective, 'life', { mode: nova.modeKey, before: current });
    this.announce(
      kind === 'life'
        ? `${nova.commander}, de ${player.name}: ${current + effective} de vida`
        : `${SEAT_COUNTER_DEFS[kind].label} de ${player.name}: ${current + effective}`,
    );
  }

  /** Toque na variação: desfaz o total inteiro e mostra "desfeito" por 2 s. */
  protected undoVariation(event: Event, f: LifeFloat): void {
    event.stopPropagation();
    const seat = this.players().find(p => p.id === f.seatId);
    if (seat && f.mode !== undefined) {
      const current = f.mode.startsWith('cmd:')
        ? seat.commanderDamage?.[Number(f.mode.slice(4))] ?? 0
        : f.mode === 'life' ? seat.life : this.counterValue(seat, f.mode as Exclude<SeatCounterKind, 'life'>);
      if (!undoStillValid(f, current)) {
        this.floats.update(list => removeFloat(list, f.key));
        return;
      }
    }
    const { list, undo } = undoFloat(this.floats(), f.key);
    if (!undo) return;
    this.floats.set(list);
    const player = this.players().find(p => p.id === undo.seatId);
    if (!player) return;

    if (undo.mode.startsWith('cmd:')) {
      this.commanderChange.emit({ victimId: player.id, sourceId: Number(undo.mode.slice(4)), delta: -undo.amount });
      this.announce(`Desfeito. ${player.name}: ${player.life + undo.amount} de vida`);
    } else if (undo.mode === 'life') {
      this.lifeChange.emit({ id: player.id, delta: undo.before - player.life });
      this.announce(`Desfeito. ${player.name}: ${undo.before} de vida`);
    } else {
      const kind = undo.mode as Exclude<SeatCounterKind, 'life'>;
      this.counterChange.emit({ id: player.id, kind, delta: undo.before - this.counterValue(player, kind) });
      this.announce(`Desfeito. ${SEAT_COUNTER_DEFS[kind].label} de ${player.name}: ${undo.before}`);
    }

    const timerKey = `${undo.seatId}:life`;
    clearTimeout(this.floatTimers.get(timerKey));
    this.floatTimers.set(
      timerKey,
      setTimeout(() => {
        this.floats.update(all => all.map(x => (x.key === f.key ? { ...x, leaving: true } : x)));
        this.floatTimers.delete(timerKey);
      }, UNDONE_MS),
    );
  }

  /** A variação visível no modo atual do assento. */
  protected novaFloats(seatId: number, modeKey: string): LifeFloat[] {
    return this.floats().filter(f => f.seatId === seatId && f.kind === 'life' && f.mode === modeKey);
  }

  protected onRevive(event: Event, seatId: number): void {
    event.stopPropagation();
    this.revive.emit(seatId);
    const player = this.players().find(p => p.id === seatId);
    if (player) this.announce(`${player.name} voltou ao jogo com 1 de vida`);
  }

  protected stopPointer(event: Event): void {
    event.stopPropagation();
  }

  private bump(seatId: number): void {
    if (this.bumpTimer) clearTimeout(this.bumpTimer);
    this.bumped.set(null);
    // Um quadro depois, para a animação recomeçar se o tranco se repetir.
    requestAnimationFrame(() => this.bumped.set(seatId));
    this.bumpTimer = setTimeout(() => this.bumped.set(null), 300);
  }

  private announce(text: string): void {
    // Mesmo texto duas vezes seguidas: o leitor só relê se a região mudar.
    this.announcement.set(this.announcement() === text ? `${text} ` : text);
  }


  protected onArtError(id: number): void {
    this.artFailed.update(set => new Set(set).add(id));
  }

  protected onPointerCancel(): void {
    this.swipeStart = null;
  }

  protected floatsFor(seatId: number): LifeFloat[] {
    return this.floats().filter(f => f.seatId === seatId);
  }

  protected onFloatDone(key: number): void {
    this.floats.update(list => removeFloat(list, key));
  }

  protected zoneClass(zone: TapZone): string {
    return zone;
  }

  private kindFor(id: number): SeatCounterKind {
    return this.modes()[id] ?? 'life';
  }

  private counterValue(player: SeatPlayer, kind: SeatCounterKind): number {
    if (kind === 'life') return player.life;
    if (kind === 'poison') return player.poison ?? 0;
    return player.counters?.[kind] ?? 0;
  }

  private buildBadges(player: SeatPlayer, activeKind: SeatCounterKind): SeatBadge[] {
    const badges: SeatBadge[] = [];
    for (const kind of SEAT_COUNTER_ORDER) {
      if (kind === activeKind) continue;
      const value = this.counterValue(player, kind);
      // Vida aparece sempre que não é o contador ativo; o resto só quando > 0.
      if (kind !== 'life' && value <= 0) continue;
      const def = SEAT_COUNTER_DEFS[kind];
      badges.push({
        kind,
        iconPath: MTG_ICON_PATHS[def.icon],
        label: def.label,
        value,
        lethal: kind === 'poison' && value >= POISON_LETHAL,
      });
    }
    return badges;
  }

  private pushFloat(
    seatId: number,
    delta: number,
    kind: FloatKind = 'life',
    seat?: { mode: string; before: number },
  ): void {
    this.floats.update(list => upsertFloat(list, seatId, delta, ++this.floatSeq, kind, seat));

    const timerKey = `${seatId}:${kind}`;
    clearTimeout(this.floatTimers.get(timerKey));
    this.floatTimers.set(
      timerKey,
      setTimeout(() => {
        this.floats.update(list => markLeaving(list, seatId, kind));
        this.floatTimers.delete(timerKey);
      }, seat ? FLOAT_WINDOW_SEAT_MS : FLOAT_WINDOW_MS),
    );
  }

  /** Fecha o float ativo do assento na hora (troca de contador no meio da janela). */
  private closeFloat(seatId: number): void {
    const timerKey = `${seatId}:life`;
    clearTimeout(this.floatTimers.get(timerKey));
    this.floatTimers.delete(timerKey);
    this.floats.update(list => markLeaving(list, seatId));
  }
}

/** Golpes de comandante somados enquanto a rosca esteve aberta. */
export interface CommanderHitBatch {
  seq: number;
  hits: { victimId: number; sourceId: number; amount: number }[];
}
