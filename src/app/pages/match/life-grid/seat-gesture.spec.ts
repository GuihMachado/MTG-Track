import { describe, expect, it } from 'vitest';
import { SeatOrientation } from './grid-layout';
import {
  endGesture,
  GestureState,
  HOLD_DELAY_MS,
  HOLD_REPEAT_MS,
  moveGesture,
  sideOf,
  Side,
  startGesture,
  swipeSideways,
  tickGesture,
} from './seat-gesture';
import { swipeTowardPlayer } from './seat-counters';
import { nextMode } from './seat-mode';

const ORIENTATIONS: SeatOrientation[] = ['down', 'up', 'left', 'right'];

/** Vetor na tela que aponta para a DIREITA de quem senta. */
const RIGHT: Record<SeatOrientation, [number, number]> = {
  down: [1, 0],
  up: [-1, 0],
  left: [0, 1],
  right: [0, -1],
};
/** Vetor na tela que aponta PARA o corpo de quem senta. */
const TOWARD: Record<SeatOrientation, [number, number]> = {
  down: [0, 1],
  up: [0, -1],
  left: [-1, 0],
  right: [1, 0],
};

/** Assento de 200×300 com o canto em (100, 100): centro em (200, 250). */
const RECT = { left: 100, top: 100, width: 200, height: 300 };
const CX = 200;
const CY = 250;

/** Ponto de partida dentro da zona do lado pedido (60 px do centro, para a direita/esquerda de quem senta). */
function zonePoint(o: SeatOrientation, side: Side): [number, number] {
  const [rx, ry] = RIGHT[o];
  return [CX + rx * 60 * side, CY + ry * 60 * side];
}

/** Toca e desliza: começa em `side`, anda `along` (direita de quem senta) e `toward`, e solta. */
function run(o: SeatOrientation, side: Side, along: number, toward: number, steps = 4) {
  const [x0, y0] = zonePoint(o, side);
  expect(sideOf(o, RECT, x0, y0)).toBe(side);
  let s: GestureState = startGesture(o, side, x0, y0, 0);
  const dx = RIGHT[o][0] * along + TOWARD[o][0] * toward;
  const dy = RIGHT[o][1] * along + TOWARD[o][1] * toward;
  for (let i = 1; i <= steps; i++) s = moveGesture(s, x0 + (dx * i) / steps, y0 + (dy * i) / steps);
  return endGesture(s, x0 + dx, y0 + dy);
}

describe('referencial de quem senta', () => {
  for (const o of ORIENTATIONS) {
    it(`${o}: os vetores de teste batem com swipeTowardPlayer e swipeSideways`, () => {
      expect(swipeSideways(o, ...RIGHT[o])).toBe(1);
      expect(swipeTowardPlayer(o, ...TOWARD[o])).toBe(1);
      expect(Math.abs(swipeSideways(o, ...TOWARD[o]))).toBe(0);
      expect(Math.abs(swipeTowardPlayer(o, ...RIGHT[o]))).toBe(0);
    });
  }
});

describe('C4.9 toque nas laterais × deslize de lado', () => {
  for (const o of ORIENTATIONS) {
    describe(o, () => {
      it('toque parado na esquerda tira 1; na direita soma 1', () => {
        expect(run(o, -1, 0, 0, 0)).toEqual({ kind: 'tap', side: -1 });
        expect(run(o, 1, 0, 0, 0)).toEqual({ kind: 'tap', side: 1 });
      });

      it('tremida dentro da folga (8 px) ainda é toque', () => {
        expect(run(o, 1, 6, 5)).toEqual({ kind: 'tap', side: 1 });
      });

      it('o toque só sai ao soltar: encostar e mover não produz nada', () => {
        const [x, y] = zonePoint(o, 1);
        const s = startGesture(o, 1, x, y, 0);
        expect(moveGesture(s, x + 3, y + 3).phase).toBe('pending');
      });

      it('arraste lateral de 40 px começando na zona − troca o modo, sem toque', () => {
        expect(run(o, -1, 40, 0)).toEqual({ kind: 'mode', axis: 'side', step: 1 });
        expect(run(o, -1, -40, 0)).toEqual({ kind: 'mode', axis: 'side', step: -1 });
      });

      it('o mesmo começando na zona +', () => {
        expect(run(o, 1, 40, 0)).toEqual({ kind: 'mode', axis: 'side', step: 1 });
        expect(run(o, 1, -40, 0)).toEqual({ kind: 'mode', axis: 'side', step: -1 });
      });

      it('deslize na direção do jogador cicla contadores', () => {
        expect(run(o, 1, 0, 40)).toEqual({ kind: 'mode', axis: 'player', step: 1 });
        expect(run(o, -1, 0, -40)).toEqual({ kind: 'mode', axis: 'player', step: -1 });
      });

      it('arraste de 20 px (entre a folga e o limiar) não faz nada', () => {
        expect(run(o, -1, 20, 0)).toBeNull();
        expect(run(o, 1, 0, -20)).toBeNull();
        expect(run(o, 1, 35, 0)).toBeNull();
      });

      it('diagonal decide pelo eixo maior; empate não troca', () => {
        expect(run(o, 1, 45, 30)).toEqual({ kind: 'mode', axis: 'side', step: 1 });
        expect(run(o, -1, -20, 50)).toEqual({ kind: 'mode', axis: 'player', step: 1 });
        expect(run(o, 1, 40, 40)).toBeNull();
      });

      it('ir além da folga e voltar ao ponto de partida não vira toque', () => {
        const [x, y] = zonePoint(o, 1);
        let s = startGesture(o, 1, x, y, 0);
        s = moveGesture(s, x + 15, y + 15);
        expect(endGesture(s, x, y)).toBeNull();
      });
    });
  }
});

describe('C4.10 segurar × deslizar', () => {
  for (const o of ORIENTATIONS) {
    describe(o, () => {
      it('dedo parado 450 ms dá o 1º passo e repete a cada 600 ms', () => {
        const [x, y] = zonePoint(o, -1);
        let s = startGesture(o, -1, x, y, 0);
        let r = tickGesture(s, HOLD_DELAY_MS - 1);
        expect(r.output).toBeNull();
        r = tickGesture(r.state, HOLD_DELAY_MS);
        expect(r.output).toEqual({ kind: 'hold-step', side: -1 });
        expect(tickGesture(r.state, HOLD_DELAY_MS + HOLD_REPEAT_MS - 1).output).toBeNull();
        r = tickGesture(r.state, HOLD_DELAY_MS + HOLD_REPEAT_MS);
        expect(r.output).toEqual({ kind: 'hold-step', side: -1 });
        s = r.state;
        // Soltar depois de segurar não vira toque.
        expect(endGesture(s, x, y)).toBeNull();
      });

      it('dedo que move 12 px aos 300 ms não dá passo nenhum', () => {
        const [x, y] = zonePoint(o, 1);
        let s = startGesture(o, 1, x, y, 0);
        s = moveGesture(s, x + RIGHT[o][0] * 12, y + RIGHT[o][1] * 12);
        expect(tickGesture(s, HOLD_DELAY_MS).output).toBeNull();
        expect(tickGesture(s, 2000).output).toBeNull();
        expect(endGesture(s, x + RIGHT[o][0] * 12, y + RIGHT[o][1] * 12)).toBeNull();
      });

      it('dedo segurando que move 50 px aos 1200 ms: passos param e o modo não muda', () => {
        const [x, y] = zonePoint(o, 1);
        let s = startGesture(o, 1, x, y, 0);
        let r = tickGesture(s, 450);
        r = tickGesture(r.state, 1050);
        s = moveGesture(r.state, x + RIGHT[o][0] * 50, y + RIGHT[o][1] * 50);
        expect(tickGesture(s, 1650).output).toBeNull();
        expect(endGesture(s, x + RIGHT[o][0] * 50, y + RIGHT[o][1] * 50)).toBeNull();
      });
    });
  }
});

describe('C5.5 modo de comandante: − e + dentro da área do deslize de lado', () => {
  // Assento 1 vendo o dano de Krenko (assento 3); origens na ordem da mesa: 3, 4, 2.
  const sources = [3, 4, 2];
  const krenko = { source: 3 };
  for (const o of ORIENTATIONS) {
    it(`${o}: toque em − cura 1, em + soma 1; deslize de 40 px começando em − ou + troca de comandante sem ajuste`, () => {
      expect(run(o, -1, 0, 0, 0)).toEqual({ kind: 'tap', side: -1 });
      expect(run(o, 1, 0, 0, 0)).toEqual({ kind: 'tap', side: 1 });

      const fromPlus = run(o, 1, 40, 0);
      expect(fromPlus).toEqual({ kind: 'mode', axis: 'side', step: 1 });
      expect(nextMode(krenko, 'side', 1, sources)).toEqual({ source: 4 });

      const fromMinus = run(o, -1, -40, 0);
      expect(fromMinus).toEqual({ kind: 'mode', axis: 'side', step: -1 });
      expect(nextMode(krenko, 'side', -1, sources)).toBe('life');
    });
  }
});
