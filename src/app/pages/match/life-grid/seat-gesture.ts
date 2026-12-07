/**
 * Máquina de gesto do assento (mesa centrada no assento). Toque e deslize
 * moram no mesmo lugar: o − e o + ficam nas laterais, onde o deslize de lado
 * começa. Uma só máquina, pura, decide o que um dedo quis dizer:
 *
 * - toque: sai ao SOLTAR, e só se o dedo nunca passou da folga de 10 px;
 * - deslize: no fim, se o eixo dominante andou 36 px ou mais;
 * - entre a folga e o limiar: nada (cancela o toque, não troca o modo);
 * - segurar: arma aos 450 ms só com o dedo parado dentro da folga e repete a
 *   cada 600 ms; mover além da folga durante o segurar para os passos e não
 *   troca o modo;
 * - um estado por dedo: quem guarda as máquinas indexa por `pointerId`.
 *
 * As direções são sempre de quem está sentado no assento.
 */
import { SeatOrientation } from './grid-layout';
import { swipeTowardPlayer } from './seat-counters';

/** Quanto o dedo pode tremer e ainda valer como toque. */
export const TAP_SLOP_PX = 10;
/** Quanto o eixo dominante precisa andar para valer como deslize. */
export const SWIPE_MIN_PX = 36;
/** Primeiro passo do segurar. */
export const HOLD_DELAY_MS = 450;
/** Intervalo entre os passos seguintes. */
export const HOLD_REPEAT_MS = 600;
/** Cada passo do segurar soma ou tira isto. */
export const HOLD_STEP = 5;

/** −1 = lado esquerdo de quem senta (tira), +1 = lado direito (soma). */
export type Side = -1 | 1;

export type GestureOutput =
  | { kind: 'tap'; side: Side }
  | { kind: 'hold-step'; side: Side }
  /** player: na direção do jogador (contadores); side: de lado (comandantes). */
  | { kind: 'mode'; axis: 'player' | 'side'; step: 1 | -1 }
  | null;

type Phase = 'pending' | 'holding' | 'moved' | 'cancelled';

export interface GestureState {
  readonly orientation: SeatOrientation;
  readonly side: Side;
  readonly x0: number;
  readonly y0: number;
  readonly t0: number;
  readonly phase: Phase;
  /** Próximo passo do segurar (ms, mesmo relógio dos eventos). */
  readonly nextHoldAt: number;
}

/**
 * Deslocamento para a DIREITA de quem está sentado. Perpendicular a
 * `swipeTowardPlayer`, com o mesmo referencial das zonas de grid-layout
 * (a direita de quem senta é a zona do +).
 */
export function swipeSideways(orientation: SeatOrientation, dx: number, dy: number): number {
  switch (orientation) {
    case 'down':
      return dx;
    case 'up':
      return -dx;
    case 'left':
      return dy; // sentado à esquerda olhando para +x: a direita aponta para +y
    case 'right':
      return -dy;
  }
}

/**
 * Lado do toque dentro do assento, pela posição na tela. `rect` é a caixa do
 * assento na tela (antes da rotação do conteúdo, que não muda a caixa).
 */
export function sideOf(
  orientation: SeatOrientation,
  rect: { left: number; top: number; width: number; height: number },
  x: number,
  y: number,
): Side {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  // Mesmo vetor do deslize: a partir do centro, para a direita de quem senta.
  return swipeSideways(orientation, x - cx, y - cy) >= 0 ? 1 : -1;
}

export function startGesture(
  orientation: SeatOrientation,
  side: Side,
  x: number,
  y: number,
  t: number,
): GestureState {
  return { orientation, side, x0: x, y0: y, t0: t, phase: 'pending', nextHoldAt: t + HOLD_DELAY_MS };
}

const beyondSlop = (s: GestureState, x: number, y: number) =>
  Math.hypot(x - s.x0, y - s.y0) > TAP_SLOP_PX;

/** Dedo andou. Nunca produz saída: só muda a fase. */
export function moveGesture(s: GestureState, x: number, y: number): GestureState {
  if (s.phase === 'cancelled' || s.phase === 'moved') return s;
  if (!beyondSlop(s, x, y)) return s;
  // Passou da folga: o toque morreu. Se já estava segurando, o segurar para
  // e o gesto inteiro fica cancelado (não vira deslize no fim).
  return { ...s, phase: s.phase === 'holding' ? 'cancelled' : 'moved' };
}

/**
 * Relógio do segurar. Chamado pelos temporizadores de quem guarda a máquina;
 * devolve no máximo um passo por chamada.
 */
export function tickGesture(s: GestureState, t: number): { state: GestureState; output: GestureOutput } {
  if ((s.phase !== 'pending' && s.phase !== 'holding') || t < s.nextHoldAt) return { state: s, output: null };
  return {
    state: { ...s, phase: 'holding', nextHoldAt: s.nextHoldAt + HOLD_REPEAT_MS },
    output: { kind: 'hold-step', side: s.side },
  };
}

/** Dedo saiu. Aqui nasce o toque ou o deslize. */
export function endGesture(s: GestureState, x: number, y: number): GestureOutput {
  const state = moveGesture(s, x, y);
  switch (state.phase) {
    case 'pending':
      return { kind: 'tap', side: state.side };
    case 'holding':
    case 'cancelled':
      return null;
    case 'moved': {
      const dx = x - state.x0;
      const dy = y - state.y0;
      const toward = swipeTowardPlayer(state.orientation, dx, dy);
      const across = swipeSideways(state.orientation, dx, dy);
      const major = Math.max(Math.abs(toward), Math.abs(across));
      // Entre a folga e o limiar, ou empate na diagonal: nada.
      if (major < SWIPE_MIN_PX || Math.abs(toward) === Math.abs(across)) return null;
      return Math.abs(toward) > Math.abs(across)
        ? { kind: 'mode', axis: 'player', step: toward > 0 ? 1 : -1 }
        : { kind: 'mode', axis: 'side', step: across > 0 ? 1 : -1 };
    }
  }
}
