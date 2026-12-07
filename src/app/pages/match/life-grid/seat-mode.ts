/**
 * Modo do assento na mesa centrada no assento: vida, um contador (deslize na
 * direção do jogador) ou o dano de um comandante de origem (deslize de lado).
 * Tudo puro: o componente só guarda o modo de cada assento.
 */
import { cycleCounter, SeatCounterKind } from './seat-counters';
import { GestureOutput, HOLD_REPEAT_MS, HOLD_DELAY_MS, GestureState, endGesture, moveGesture, Side, startGesture, tickGesture } from './seat-gesture';
import { SeatOrientation } from './grid-layout';

/** Dano do comandante sentado em `source` neste assento. */
export interface CommanderMode {
  source: number;
}

export type SeatMode = SeatCounterKind | CommanderMode;

export function isCommanderMode(mode: SeatMode): mode is CommanderMode {
  return typeof mode === 'object';
}

export function sameMode(a: SeatMode, b: SeatMode): boolean {
  if (isCommanderMode(a) || isCommanderMode(b)) {
    return isCommanderMode(a) && isCommanderMode(b) && a.source === b.source;
  }
  return a === b;
}

/** Quanto tempo um modo fica aberto sem toque antes de voltar para vida. */
export const MODE_IDLE_MS = 8000;

/**
 * Comandantes de origem possíveis para `seatId`: os outros assentos na ordem
 * da mesa, começando pelo seguinte (dá a volta), sem os que estão fora.
 */
export function commanderSources(
  seats: readonly { id: number; out: boolean }[],
  seatId: number,
): number[] {
  const start = seats.findIndex(s => s.id === seatId);
  if (start < 0) return [];
  const result: number[] = [];
  for (let i = 1; i < seats.length; i++) {
    const seat = seats[(start + i) % seats.length]!;
    if (!seat.out) result.push(seat.id);
  }
  return result;
}

/**
 * Próximo modo depois de um deslize. Na direção do jogador cicla os
 * contadores (vida no ciclo); de lado cicla os comandantes de origem (vida no
 * ciclo). Trocar de eixo parte da vida. Sem comandante de origem, o deslize de
 * lado não abre modo (devolve o atual).
 */
export function nextMode(
  current: SeatMode,
  axis: 'player' | 'side',
  step: 1 | -1,
  sources: readonly number[],
): SeatMode {
  if (axis === 'player') {
    return cycleCounter(isCommanderMode(current) ? 'life' : current, step);
  }
  if (sources.length === 0) return current;
  const ring: SeatMode[] = ['life', ...sources.map(source => ({ source }))];
  const index = isCommanderMode(current) ? 1 + sources.indexOf(current.source) : 0;
  // Comandante que saiu do ciclo (ficou fora) conta como vida.
  const from = index > 0 ? index : 0;
  return ring[(from + step + ring.length) % ring.length]!;
}

/** Temporizadores injetáveis (o spec usa relógio falso). */
export interface Timers {
  set(fn: () => void, ms: number): unknown;
  clear(handle: unknown): void;
  now(): number;
}

export const browserTimers: Timers = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: handle => clearTimeout(handle as ReturnType<typeof setTimeout>),
  now: () => performance.now(),
};

/**
 * Volta para vida: um prazo por assento. `touch` reinicia o prazo (todo toque
 * no assento); `clear` desarma (o assento voltou para vida).
 */
export class SeatIdleTimers {
  private handles = new Map<number, unknown>();

  constructor(
    private readonly onExpire: (seatId: number) => void,
    private readonly timers: Timers = browserTimers,
    private readonly idleMs = MODE_IDLE_MS,
  ) {}

  touch(seatId: number): void {
    this.clear(seatId);
    this.handles.set(
      seatId,
      this.timers.set(() => {
        this.handles.delete(seatId);
        this.onExpire(seatId);
      }, this.idleMs),
    );
  }

  clear(seatId: number): void {
    const handle = this.handles.get(seatId);
    if (handle !== undefined) this.timers.clear(handle);
    this.handles.delete(seatId);
  }

  dispose(): void {
    for (const handle of this.handles.values()) this.timers.clear(handle);
    this.handles.clear();
  }
}

interface Tracked {
  seatId: number;
  state: GestureState;
  timer: unknown;
}

/**
 * Os dedos na mesa: uma máquina de gesto por `pointerId`, com o relógio do
 * segurar. Dois dedos em assentos diferentes nunca se misturam.
 */
export class SeatPointers {
  private active = new Map<number, Tracked>();

  constructor(
    private readonly onOutput: (seatId: number, output: Exclude<GestureOutput, null>) => void,
    private readonly timers: Timers = browserTimers,
    private readonly vibrate: (ms: number) => void = ms => {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(ms);
    },
  ) {}

  down(pointerId: number, seatId: number, orientation: SeatOrientation, side: Side, x: number, y: number): void {
    this.cancel(pointerId);
    const state = startGesture(orientation, side, x, y, this.timers.now());
    const tracked: Tracked = { seatId, state, timer: null };
    this.active.set(pointerId, tracked);
    this.schedule(pointerId, tracked, HOLD_DELAY_MS);
  }

  move(pointerId: number, x: number, y: number): void {
    const tracked = this.active.get(pointerId);
    if (!tracked) return;
    tracked.state = moveGesture(tracked.state, x, y);
    // Passou da folga: o segurar não tem mais o que fazer.
    if (tracked.state.phase !== 'pending' && tracked.state.phase !== 'holding') this.stopTimer(tracked);
  }

  up(pointerId: number, x: number, y: number): void {
    const tracked = this.active.get(pointerId);
    if (!tracked) return;
    this.stopTimer(tracked);
    this.active.delete(pointerId);
    const output = endGesture(tracked.state, x, y);
    if (output) this.onOutput(tracked.seatId, output);
  }

  cancel(pointerId: number): void {
    const tracked = this.active.get(pointerId);
    if (!tracked) return;
    this.stopTimer(tracked);
    this.active.delete(pointerId);
  }

  /** Há dedo em andamento neste assento? */
  busy(seatId: number): boolean {
    for (const tracked of this.active.values()) if (tracked.seatId === seatId) return true;
    return false;
  }

  dispose(): void {
    for (const pointerId of [...this.active.keys()]) this.cancel(pointerId);
  }

  private schedule(pointerId: number, tracked: Tracked, ms: number): void {
    tracked.timer = this.timers.set(() => {
      if (this.active.get(pointerId) !== tracked) return;
      const { state, output } = tickGesture(tracked.state, this.timers.now());
      tracked.state = state;
      if (!output) return;
      this.vibrate(10);
      this.onOutput(tracked.seatId, output);
      this.schedule(pointerId, tracked, HOLD_REPEAT_MS);
    }, ms);
  }

  private stopTimer(tracked: Tracked): void {
    if (tracked.timer !== null) this.timers.clear(tracked.timer);
    tracked.timer = null;
  }
}

/** Quanto um ajuste de contador de fato anda: para no 0 (0 = nada a fazer). A vida não passa por aqui. */
export function flooredDelta(current: number, delta: number): number {
  return Math.max(0, current + delta) - current;
}
