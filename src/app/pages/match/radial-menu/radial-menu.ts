import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  HostListener,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { CENTER_R, CX, CY, labelPoint, labelRoom, R_OUTER, slicePath, VIEWBOX } from './radial-geometry';
import { fitText, Measure, wrapText } from './label-fit';
import { isPlatformBrowser } from '@angular/common';
import { MesaFocusTrap } from '../mesa-focus-trap';
import { MTG_ICON_PATHS, MtgIconName } from '../../../shared/icons/mtg-icons';
import { SEAT_COLORS, SeatColorCode } from '../seat-colors';
import { clockTime, formatClock } from '../table-state';
import { COMMANDER_LETHAL, CommanderDamage, shortCommander } from '../commander-damage';
import { seatClockOrder } from '../life-grid/grid-layout';
import { MesaAssentoFlag } from '../mesa-assento.flag';
import { MesaLeituraFlag } from '../mesa-leitura.flag';

/** O que a rosca pede para a mesa fazer. */
export type TableCommand =
  | { kind: 'reset-life' }
  /** Mesa nova: pede a confirmação de recomeçar (o diálogo é da partida). */
  | { kind: 'restart' }
  | { kind: 'arrange' }
  | { kind: 'cycle-color'; seatId: number }
  | { kind: 'roll'; die: 'd20' | 'd6' | 'coin' | 'first' }
  | { kind: 'clear-roll' }
  | { kind: 'finish' }
  | { kind: 'save' }
  /** Pacote Mesa (leitura): abre o painel "Gestos da mesa" (o painel é da partida). */
  | { kind: 'gestures' }
  | { kind: 'turn'; delta: number }
  | { kind: 'turn-reset' }
  | { kind: 'commander-damage'; victimId: number; sourceId: number; delta: number };

export interface MenuSeat {
  id: number;
  name: string;
  seatColor: SeatColorCode;
  commander?: string | null;
  life: number;
  commanderDamage?: CommanderDamage;
}

/** Estado do salvamento no servidor, para a fatia Salvar dizer a verdade. */
/** Um sorteio: `seq` sobe a cada rolagem, mesmo que `value` se repita. */
export interface DiceRoll {
  value: string;
  seq: number;
}

export interface SaveStatus {
  saving: boolean;
  failed: boolean;
  savedAt: Date | null;
}

type View =
  | { name: 'root' | 'reset' | 'colors' | 'dice' | 'turn' | 'victim' | 'seats' }
  | { name: 'source'; victim: number }
  | { name: 'step'; victim: number; source: number };

interface Slice {
  key: string;
  aria: string;
  run: () => void;
  icon?: MtgIconName;
  label?: string;
  sub?: string;
  /** Rótulo grande sozinho (−1, +1). */
  big?: string;
  /** Canais RGB da sombra colorida; só onde há cor no dado. */
  rgb?: string;
  /** Preenche a fatia com a cor (assentos). */
  tint?: boolean;
  danger?: boolean;
}

interface SliceVM extends Slice {
  path: string;
  x: number;
  y: number;
  textY: number;
  subY: number;
  text: string;
  /** Linha de baixo já cortada (pacote Mesa corta pela largura). */
  subText: string;
  iconPath: string | null;
  iconTransform: string;
}

interface Center {
  aria: string;
  run: () => void;
  glyph?: string;
  /** Numeral no lugar do glifo (dano acumulado, resultado do dado). */
  value?: string;
  /** Muda a cada sorteio: recria o numeral para a entrada tocar de novo
   *  mesmo quando o resultado repete (moeda "Cara" duas vezes). */
  valueKey?: number;
  caps?: string;
  mono?: string;
  /** Pacote Mesa: o valor longo (nome de quem começa) em até 2 linhas. */
  valueLines?: string[];
  /** O nome longo encolheu ao piso (13,4 unidades = 12px) para caber em 2 linhas. */
  valueTight?: boolean;
  /** Pacote Mesa: a legenda do centro em até 2 linhas, de cima para baixo. */
  capsLines?: string[];
}

/** Máximo de caracteres por rótulo — com 8 fatias o arco cabe ~15. */
const MAX_LABEL = 13;
const MAX_CAPS = 22;
/** Lado do ícone dentro da fatia, em unidades do viewBox da rosca. */
const ICON_SIZE = 28;
/** Duração da saída — tem de casar com a animação em radial-menu.css. */
const EXIT_MS = 180;

const DICE: { die: 'd20' | 'd6' | 'coin' | 'first'; label: string }[] = [
  { die: 'd20', label: 'd20' },
  { die: 'd6', label: 'd6' },
  { die: 'coin', label: 'Moeda' },
  { die: 'first', label: 'Quem começa' },
];

/**
 * Pacote Mesa (leitura): tamanhos em unidades do viewBox. A rosca é desenhada
 * a 360px para 400 unidades (0,9), então 13,4 unidades dão 12px na tela.
 * Têm de casar com radial-menu.css (:host(.leitura)).
 */
const LEITURA_TEXT = 13.4;
const LEITURA_VALUE = 17;
/** Larguras da legenda do centro: a linha de cima (mais perto da borda do furo) e a de baixo. */
const CAPS_WIDTHS = [49, 92];
/** Largura de cada linha do valor longo dentro do círculo do centro. */
const VALUE_WIDTH = 66;
/** Duas linhas a 13,4 unidades, a ±8 do centro, cabem numa corda de ~74 no furo de raio 40. */
const VALUE_TIGHT_WIDTH = 72;

const cut = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

/**
 * Comandos da mesa em rosca, abertos pelo toque simples na moeda do centro.
 *
 * Os submenus trocam as fatias no lugar, sem fechar; o centro volta um nível
 * e, na raiz, fecha. O dano de comandante é um caminho de três vistas: quem
 * levou → de qual comandante → anel em duas metades −1/+1, com o total no
 * centro (cada ponto também sai da vida — quem desconta é a mesa).
 */
@Component({
  selector: 'app-radial-menu',
  standalone: true,
  imports: [MesaFocusTrap],
  templateUrl: './radial-menu.html',
  styleUrl: './radial-menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.leitura]': 'leitura.ligada()' },
})
export class RadialMenu {
  /** Mesa centrada no assento: fatias novas entram na fase 6. */
  protected mesa = inject(MesaAssentoFlag);
  /** Pacote Mesa (leitura e acessibilidade). */
  protected leitura = inject(MesaLeituraFlag);
  open = input(false);
  seats = input.required<MenuSeat[]>();
  /** Início da partida (ms): o cronômetro do centro. */
  startedAt = input.required<number>();
  startingLife = input(40);
  turn = input(1);
  save = input.required<SaveStatus>();
  /** Resultado do último sorteio, mostrado no centro da vista de Dado. */
  diceResult = input<DiceRoll | null>(null);

  command = output<TableCommand>();
  closed = output<void>();

  protected readonly viewBox = `0 0 ${VIEWBOX} ${VIEWBOX}`;
  protected readonly cx = CX;
  protected readonly cy = CY;
  protected readonly centerR = CENTER_R;
  protected readonly rimR = R_OUTER + 5;

  protected view = signal<View>({ name: 'root' });

  /** Mede texto com a fonte da rosca (canvas); null no SSR, que usa o corte por contagem. */
  private readonly measurer = isPlatformBrowser(inject(PLATFORM_ID)) ? this.makeMeasurer() : null;

  /**
   * Sobe quando uma fonte termina de carregar: o canvas mede com a fonte de
   * reserva enquanto o peso do Inter não chegou, e a rosca refaz os cortes.
   */
  private readonly fontsTick = signal(0);

  /**
   * Presença no DOM. Não é o mesmo que `open()`: ao fechar, a rosca fica
   * montada por mais 180ms para a animação de saída rodar.
   */
  protected mounted = signal(false);
  protected closing = signal(false);
  private exitTimer: ReturnType<typeof setTimeout> | null = null;

  private now = signal(Date.now());

  constructor() {
    effect(() => {
      if (this.open()) {
        if (this.exitTimer) clearTimeout(this.exitTimer);
        this.closing.set(false);
        this.now.set(Date.now());
        this.mounted.set(true);
        return;
      }
      if (!untracked(this.mounted)) return;
      this.closing.set(true);
      this.exitTimer = setTimeout(() => {
        this.mounted.set(false);
        this.closing.set(false);
        this.view.set({ name: 'root' });
      }, EXIT_MS);
    });

    // Pacote Mesa: cada vista nova começa com o foco na primeira fatia. A
    // armadilha (MesaFocusTrap no svg) prende o Tab e devolve o foco ao centro.
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    afterRenderEffect(() => {
      this.view();
      if (!this.leitura.ligada() || !this.mounted() || untracked(this.closing)) return;
      host.nativeElement.querySelector<SVGElement>('.wheel .slice, .wheel .center')?.focus();
    });

    // Pacote Mesa: pede os pesos da rosca e refaz os cortes quando chegam.
    const fonts = this.measurer && typeof document !== 'undefined' ? document.fonts : undefined;
    const onFonts = () => this.fontsTick.update(n => n + 1);
    let fontsAsked = false;
    if (fonts) {
      // O ouvinte só nasce com a chave ligada (e a rosca montada).
      effect(() => {
        if (fontsAsked || !this.leitura.ligada() || !this.mounted()) return;
        fontsAsked = true;
        fonts.addEventListener('loadingdone', onFonts);
        const sans = getComputedStyle(document.documentElement).getPropertyValue('--font-sans') || 'sans-serif';
        Promise.all([400, 500, 600, 700].map(w => fonts.load(`${w} 16px ${sans}`)))
          .catch(() => undefined)
          .then(onFonts);
      });
    }

    // O relógio só tem leitor com a rosca aberta; fechada, o set não acorda nada.
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => {
      fonts?.removeEventListener('loadingdone', onFonts);
      clearInterval(timer);
      if (this.exitTimer) clearTimeout(this.exitTimer);
    });
  }

  private makeMeasurer(): ((font: 'sans' | 'mono', weight: number, size: number) => Measure) | null {
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) return null;
    let families: Record<'sans' | 'mono', string> | null = null;
    return (font, weight, size) => text => {
      if (!families) {
        const css = getComputedStyle(document.documentElement);
        families = { sans: css.getPropertyValue('--font-sans') || 'sans-serif', mono: css.getPropertyValue('--font-mono') || 'monospace' };
      }
      ctx.font = `${weight} ${size}px ${families[font]}`;
      return ctx.measureText(text).width;
    };
  }

  private seat(id: number): MenuSeat | undefined {
    return this.seats().find(s => s.id === id);
  }

  private go(view: View): void {
    this.view.set(view);
  }

  private emit(command: TableCommand): void {
    this.command.emit(command);
  }

  private rgbOf(color: SeatColorCode): string {
    return `var(${SEAT_COLORS[color].rgbVarName})`;
  }

  private commanderOf(seat: MenuSeat): string {
    return shortCommander(seat.commander) || seat.name;
  }

  /** Outros assentos: as fontes possíveis de dano em `victimId`. */
  private sourcesFor(victimId: number): MenuSeat[] {
    return this.seats().filter(s => s.id !== victimId);
  }

  private saveSub(): string {
    const status = this.save();
    if (status.saving) return 'salvando…';
    if (status.failed) return 'falhou';
    return status.savedAt ? `às ${clockTime(status.savedAt)}` : 'não salva';
  }

  /**
   * Salvar no texto do copy deck da mesa nova: "salva às 21:40" ou "não salvo".
   * Com o pacote Mesa (leitura), antes do primeiro salvamento fica sem apoio
   * (decisão salvar-sem-apoio).
   */
  private saveSubNova(): string {
    const status = this.save();
    if (status.saving) return 'salvando…';
    if (status.failed) return 'falhou';
    if (status.savedAt) return `salva às ${clockTime(status.savedAt)}`;
    return this.leitura.ligada() ? '' : 'não salvo';
  }

  /** Assentos na ordem dos lugares na tela, no sentido do relógio (pacote Mesa). */
  private seatsByPlace(): MenuSeat[] {
    const seats = this.seats();
    return seatClockOrder(seats.length).map(i => seats[i]!).filter(Boolean);
  }

  /**
   * Mesa nova: só o que é da mesa inteira. Ordem do rascunho, no sentido do
   * relógio a partir do topo; Recomeçar e Encerrar longe um do outro.
   */
  private novaRootSlices(): Slice[] {
    const sub = this.saveSubNova();
    const saved = this.save().savedAt;
    // Pacote Mesa (leitura): a sétima fatia, entre Dado e Salvar.
    const gestures: Slice[] = this.leitura.ligada()
      ? [{ key: 'gestures', icon: 'gestures', label: 'Gestos', sub: 'como usar', aria: 'Gestos da mesa: como usar', run: () => this.emit({ kind: 'gestures' }) }]
      : [];
    return [
      { key: 'turn', icon: 'turn', label: `Turno ${this.turn()}`, aria: `Corrigir o turno, agora no ${this.turn()}`, run: () => this.go({ name: 'turn' }) },
      { key: 'dice', icon: 'dice', label: 'Dado', aria: 'Dado e quem começa', run: () => this.go({ name: 'dice' }) },
      ...gestures,
      {
        key: 'save', icon: 'save', label: 'Salvar', sub,
        aria: saved ? `Salvar a mesa. Última vez às ${clockTime(saved)}` : 'Salvar a mesa. Ainda não salva',
        run: () => { if (!this.save().saving) this.emit({ kind: 'save' }); },
      },
      {
        key: 'finish', icon: 'finish', label: 'Encerrar', aria: 'Encerrar a partida', danger: true,
        rgb: 'var(--danger-rgb)', run: () => this.emit({ kind: 'finish' }),
      },
      { key: 'seats', icon: 'swap', label: 'Assentos', sub: 'lugar e cor', aria: 'Trocar lugar e cor dos assentos', run: () => this.go({ name: 'seats' }) },
      { key: 'restart', icon: 'refresh', label: 'Recomeçar', aria: 'Recomeçar a partida', run: () => this.emit({ kind: 'restart' }) },
    ];
  }

  private rootSlices(): Slice[] {
    if (this.mesa.ligada()) return this.novaRootSlices();
    return [
      { key: 'life', icon: 'life', label: 'Vidas', aria: 'Vidas', run: () => this.go({ name: 'reset' }) },
      { key: 'seats', icon: 'swap', label: 'Assentos', aria: 'Trocar assentos', run: () => this.emit({ kind: 'arrange' }) },
      { key: 'colors', icon: 'colors', label: 'Cores', aria: 'Cores dos assentos', run: () => this.go({ name: 'colors' }) },
      { key: 'dice', icon: 'dice', label: 'Dado', aria: 'Dado', run: () => this.go({ name: 'dice' }) },
      {
        key: 'commander', icon: 'commander', label: 'Comandante', aria: 'Dano de comandante',
        rgb: 'var(--accent-rgb)', run: () => this.go({ name: 'victim' }),
      },
      {
        key: 'save', icon: 'save', label: 'Salvar', sub: this.saveSub(),
        aria: `Salvar mesa, ${this.saveSub()}`,
        run: () => { if (!this.save().saving) this.emit({ kind: 'save' }); },
      },
      { key: 'turn', icon: 'turn', label: `Turno ${this.turn()}`, aria: 'Corrigir o turno', run: () => this.go({ name: 'turn' }) },
      {
        key: 'finish', icon: 'finish', label: 'Encerrar', aria: 'Encerrar partida', danger: true,
        rgb: 'var(--danger-rgb)', run: () => this.emit({ kind: 'finish' }),
      },
    ];
  }

  /** Fatias, rotação do anel e centro da vista atual. */
  protected wheel = computed<{ slices: SliceVM[]; center: Center }>(() => {
    if (this.leitura.ligada()) this.fontsTick();
    const view = this.view();
    const back = (to: View, caps?: string, mono?: string): Center =>
      ({ glyph: '←', aria: 'Voltar', run: () => this.go(to), caps, mono });
    const root: View = { name: 'root' };
    let slices: Slice[] = [];
    let offset = 0;
    let center: Center;

    switch (view.name) {
      case 'reset': {
        const life = this.startingLife();
        offset = -90;
        slices = [
          { key: 'cancel', label: 'Cancelar', aria: 'Cancelar', run: () => this.go(root) },
          {
            key: 'confirm', label: `Todos a ${life}`, sub: 'zera dano e turno', danger: true,
            rgb: 'var(--danger-rgb)', aria: `Voltar todos para ${life}, zerar veneno, contadores, dano de comandante e turno`,
            run: () => this.emit({ kind: 'reset-life' }),
          },
        ];
        center = back(root, 'Voltar todos?');
        break;
      }
      case 'seats':
        // Mesa nova: Assentos junta o lugar (trocar) e a cor.
        slices = [
          { key: 'arrange', icon: 'swap', label: 'Lugar', aria: 'Trocar o lugar dos assentos', run: () => this.emit({ kind: 'arrange' }) },
          { key: 'colors', icon: 'colors', label: 'Cor', aria: 'Trocar a cor dos assentos', run: () => this.go({ name: 'colors' }) },
        ];
        offset = -90;
        center = back(root, 'Assentos');
        break;
      case 'colors':
        // Pacote Mesa (leitura): na ordem dos lugares na tela, não da lista.
        slices = (this.leitura.ligada() ? this.seatsByPlace() : this.seats()).map(seat => ({
          key: `color-${seat.id}`, label: seat.name, sub: seat.seatColor, tint: true,
          rgb: this.rgbOf(seat.seatColor), aria: `Trocar a cor de ${seat.name}`,
          run: () => this.emit({ kind: 'cycle-color', seatId: seat.id }),
        }));
        center = back(this.mesa.ligada() ? { name: 'seats' } : root, 'Cores');
        break;
      case 'dice': {
        slices = DICE.map(item => ({
          key: item.die, label: item.label, aria: `Sortear ${item.label}`,
          icon: item.die === 'd20' || item.die === 'd6' ? 'dice' : undefined,
          run: () => this.emit({ kind: 'roll', die: item.die }),
        }));
        const result = this.diceResult();
        center = result
          ? { value: result.value, valueKey: result.seq, aria: 'Limpar resultado', caps: this.leitura.ligada() ? 'Limpar' : 'Toque para limpar', run: () => this.emit({ kind: 'clear-roll' }) }
          : back(root, 'Dado');
        break;
      }
      case 'turn':
        offset = -60;
        slices = [
          { key: 'minus', big: '−1', aria: 'Voltar um turno', run: () => this.emit({ kind: 'turn', delta: -1 }) },
          { key: 'plus', big: '+1', aria: 'Passar o turno', run: () => this.emit({ kind: 'turn', delta: 1 }) },
          {
            key: 'restart', icon: 'refresh', label: this.mesa.ligada() ? 'Turno 1' : 'Recomeçar', aria: 'Voltar ao turno 1',
            run: () => this.emit({ kind: 'turn-reset' }),
          },
        ];
        center = back(root, `Turno ${this.turn()}`);
        break;
      case 'victim':
        slices = this.seats().map(seat => ({
          key: `victim-${seat.id}`, label: seat.name, sub: `${seat.life} de vida`, tint: true,
          rgb: this.rgbOf(seat.seatColor), aria: `Dano em ${seat.name}`,
          run: () => {
            // Mesa de dois: só há um comandante possível, pula a escolha.
            const sources = this.sourcesFor(seat.id);
            if (sources.length === 1) this.go({ name: 'step', victim: seat.id, source: sources[0]!.id });
            else this.go({ name: 'source', victim: seat.id });
          },
        }));
        center = back(root, 'Quem levou?');
        break;
      case 'source': {
        const victim = this.seat(view.victim);
        if (!victim) return this.emptyWheel();
        slices = this.sourcesFor(victim.id).map(source => {
          const taken = victim.commanderDamage?.[source.id] ?? 0;
          return {
            key: `source-${source.id}`, label: this.commanderOf(source), sub: `${taken} / ${COMMANDER_LETHAL}`,
            tint: true, rgb: this.rgbOf(source.seatColor),
            aria: `Dano de ${this.commanderOf(source)} em ${victim.name}: ${taken}`,
            run: () => this.go({ name: 'step', victim: victim.id, source: source.id }),
          };
        });
        center = back({ name: 'victim' }, `Dano em ${victim.name}`, `${victim.life} de vida`);
        break;
      }
      case 'step': {
        const victim = this.seat(view.victim);
        const source = this.seat(view.source);
        if (!victim || !source) return this.emptyWheel();
        const taken = victim.commanderDamage?.[source.id] ?? 0;
        const name = this.commanderOf(source);
        const hit = (delta: number) =>
          this.emit({ kind: 'commander-damage', victimId: victim.id, sourceId: source.id, delta });
        offset = -90;
        slices = [
          { key: 'minus', big: '−1', aria: `Tirar 1 de dano de ${name}`, run: () => hit(-1) },
          { key: 'plus', big: '+1', aria: `Somar 1 de dano de ${name}`, rgb: this.rgbOf(source.seatColor), run: () => hit(1) },
        ];
        const to: View = this.sourcesFor(victim.id).length === 1 ? { name: 'victim' } : { name: 'source', victim: victim.id };
        center = {
          value: String(taken),
          aria: `${taken} de dano de ${name} em ${victim.name}. Voltar`,
          caps: `${name} → ${victim.name}`,
          mono: taken >= COMMANDER_LETHAL ? 'fora' : `vida ${victim.life}`,
          run: () => this.go(to),
        };
        break;
      }
      default:
        slices = this.rootSlices();
        center = {
          glyph: '✕', aria: 'Fechar comandos', run: () => this.closed.emit(),
          // Pacote Mesa: só o relógio, numa linha; o turno já está na fatia Turno.
          caps: this.leitura.ligada()
            ? formatClock(this.now() - this.startedAt())
            : `Turno ${this.turn()} · ${formatClock(this.now() - this.startedAt())}`,
        };
    }

    return { slices: this.layout(slices, offset), center: this.fitCenter(center) };
  });

  /** Legenda e valor do centro: por contagem na mesa de hoje; pela largura no pacote Mesa. */
  private fitCenter(center: Center): Center {
    const measurer = this.leitura.ligada() ? this.measurer : null;
    if (!measurer) return { ...center, caps: center.caps && cut(center.caps, MAX_CAPS) };
    const capsLines = center.caps ? this.capsLines(center.caps, measurer('sans', 500, LEITURA_TEXT)) : undefined;
    const value = center.value;
    if (value === undefined || value.length <= 3) return { ...center, capsLines };
    // Uma linha a 17 se couber; senão encolhe ao piso e quebra em até 2, com "…" no fim.
    const big = measurer('sans', 700, LEITURA_VALUE);
    if (big(value) <= VALUE_WIDTH) return { ...center, capsLines, valueLines: [value] };
    const small = measurer('sans', 700, LEITURA_TEXT);
    const valueLines = wrapText(value, [VALUE_TIGHT_WIDTH, VALUE_TIGHT_WIDTH], small);
    return { ...center, capsLines, valueLines, valueTight: true };
  }

  /** Uma linha, perto do centro, se couber; senão duas, com a de cima mais curta. */
  private capsLines(caps: string, measure: Measure): string[] {
    if (measure(caps) <= CAPS_WIDTHS[1]!) return [caps];
    return wrapText(caps, CAPS_WIDTHS, measure);
  }

  private emptyWheel(): { slices: SliceVM[]; center: Center } {
    return { slices: [], center: { glyph: '←', aria: 'Voltar', run: () => this.go({ name: 'root' }) } };
  }

  private layout(slices: Slice[], offset: number): SliceVM[] {
    const count = slices.length;
    const scale = ICON_SIZE / 24;
    const measurer = this.leitura.ligada() ? this.measurer : null;
    const measureLabel = measurer?.('sans', 600, LEITURA_TEXT);
    // O apoio vai em sans no pacote Mesa: em mono, "salva às 21:40" não cabe a 12px em 7 fatias.
    const measureSub = measurer?.('sans', 400, LEITURA_TEXT);
    return slices.map((slice, index) => {
      const { x, y } = labelPoint(index, count, offset);
      const hasIcon = !!slice.icon;
      const hasSub = !!slice.sub;
      // O bloco ícone + rótulo (+ linha de baixo) fica centrado no meio do anel.
      const iconTop = y - (hasSub ? 32 : 26);
      const textY = hasIcon ? (hasSub ? y + 8 : y + 14) : hasSub ? y - 7 : y;
      const subY = hasIcon ? y + 22 : y + 10;
      const label = slice.label ?? '';
      const sub = slice.sub ?? '';
      return {
        ...slice,
        path: slicePath(index, count, offset),
        x,
        y,
        textY,
        subY,
        // Pacote Mesa: corte pela largura que a fatia tem na altura do texto.
        text: measureLabel ? fitText(label, labelRoom(index, count, offset, x, textY, 16), measureLabel) : cut(label, MAX_LABEL),
        subText: measureSub ? fitText(sub, labelRoom(index, count, offset, x, subY, 15), measureSub) : sub,
        iconPath: slice.icon ? MTG_ICON_PATHS[slice.icon] : null,
        iconTransform: `translate(${x - ICON_SIZE / 2} ${iconTop}) scale(${scale})`,
      };
    });
  }

  @HostListener('document:keydown.escape')
  protected escape(): void {
    if (!this.mounted() || this.closing()) return;
    const view = this.view();
    if (view.name === 'root') this.closed.emit();
    else if (view.name === 'step') this.wheel().center.run();
    else if (view.name === 'source') this.go({ name: 'victim' });
    else if (view.name === 'colors' && this.mesa.ligada()) this.go({ name: 'seats' });
    else this.go({ name: 'root' });
  }

  /** Clique no véu, fora da rosca, fecha. */
  protected onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.closed.emit();
  }
}
