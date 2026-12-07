import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commanderSources, flooredDelta, nextMode, SeatIdleTimers, SeatMode, SeatPointers, Timers } from './seat-mode';
import { SeatOrientation } from './grid-layout';

const fakeTimers: Timers = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: h => clearTimeout(h as ReturnType<typeof setTimeout>),
  now: () => Date.now(),
};

describe('C4.1 ciclo de modos pelos eixos', () => {
  const seats = [
    { id: 1, out: false },
    { id: 2, out: false },
    { id: 3, out: true },
    { id: 4, out: false },
  ];

  it('comandantes de origem na ordem da mesa, a partir do seguinte, sem os fora', () => {
    expect(commanderSources(seats, 1)).toEqual([2, 4]);
    expect(commanderSources(seats, 2)).toEqual([4, 1]);
    expect(commanderSources(seats, 4)).toEqual([1, 2]);
    expect(commanderSources([{ id: 1, out: false }, { id: 2, out: true }], 1)).toEqual([]);
  });

  it('na direção do jogador: contadores, com vida no ciclo', () => {
    expect(nextMode('life', 'player', 1, [2])).toBe('poison');
    expect(nextMode('poison', 'player', 1, [2])).toBe('energy');
    expect(nextMode('life', 'player', -1, [2])).toBe('rad');
    expect(nextMode('rad', 'player', 1, [2])).toBe('life');
  });

  it('de lado: comandantes de origem, com vida no ciclo', () => {
    const sources = [2, 4];
    let mode: SeatMode = 'life';
    mode = nextMode(mode, 'side', 1, sources);
    expect(mode).toEqual({ source: 2 });
    mode = nextMode(mode, 'side', 1, sources);
    expect(mode).toEqual({ source: 4 });
    mode = nextMode(mode, 'side', 1, sources);
    expect(mode).toBe('life');
    expect(nextMode('life', 'side', -1, sources)).toEqual({ source: 4 });
  });

  it('trocar de eixo parte da vida', () => {
    expect(nextMode({ source: 2 }, 'player', 1, [2])).toBe('poison');
    expect(nextMode('energy', 'side', 1, [2, 4])).toEqual({ source: 2 });
  });

  it('sem comandante de origem, o deslize de lado não abre modo', () => {
    expect(nextMode('life', 'side', 1, [])).toBe('life');
  });

  it('comandante que ficou fora sai do ciclo e conta como vida', () => {
    expect(nextMode({ source: 3 }, 'side', 1, [2, 4])).toEqual({ source: 2 });
  });
});

describe('C4.2 volta para vida após 8 s sem toque', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('7,9 s mantém; 8 s volta; um toque reinicia a contagem', () => {
    const expired: number[] = [];
    const idle = new SeatIdleTimers(id => expired.push(id), fakeTimers);
    idle.touch(7);
    vi.advanceTimersByTime(7900);
    expect(expired).toEqual([]);
    vi.advanceTimersByTime(100);
    expect(expired).toEqual([7]);

    idle.touch(7);
    vi.advanceTimersByTime(7000);
    idle.touch(7); // toque no meio reinicia
    vi.advanceTimersByTime(7900);
    expect(expired).toEqual([7]);
    vi.advanceTimersByTime(100);
    expect(expired).toEqual([7, 7]);
  });

  it('clear desarma e cada assento tem o próprio prazo', () => {
    const expired: number[] = [];
    const idle = new SeatIdleTimers(id => expired.push(id), fakeTimers);
    idle.touch(1);
    vi.advanceTimersByTime(4000);
    idle.touch(2);
    idle.clear(1);
    vi.advanceTimersByTime(8000);
    expect(expired).toEqual([2]);
  });
});

describe('C4.3 / C4.10 dedos na mesa com relógio falso', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function setup() {
    const outputs: { seat: number; out: unknown; at: number }[] = [];
    const vibrate = vi.fn();
    const t0 = Date.now();
    const pointers = new SeatPointers((seat, out) => outputs.push({ seat, out, at: Date.now() - t0 }), fakeTimers, vibrate);
    return { pointers, outputs, vibrate };
  }

  it('segurar: passos de ±5 aos 450, 1050 e 1650 ms, com vibração em cada um', () => {
    const { pointers, outputs, vibrate } = setup();
    pointers.down(1, 10, 'left', 1, 100, 100);
    vi.advanceTimersByTime(449);
    expect(outputs).toEqual([]);
    vi.advanceTimersByTime(1);
    vi.advanceTimersByTime(600);
    vi.advanceTimersByTime(600);
    expect(outputs.map(o => o.at)).toEqual([450, 1050, 1650]);
    expect(outputs.every(o => (o.out as { kind: string }).kind === 'hold-step')).toBe(true);
    expect(vibrate).toHaveBeenCalledTimes(3);
    expect(vibrate).toHaveBeenCalledWith(10);
    pointers.up(1, 100, 100);
    vi.advanceTimersByTime(3000);
    expect(outputs).toHaveLength(3); // soltar para e não vira toque
  });

  it('toque rápido sai ao soltar, sem vibrar', () => {
    const { pointers, outputs, vibrate } = setup();
    pointers.down(1, 10, 'down', -1, 50, 50);
    vi.advanceTimersByTime(120);
    pointers.up(1, 52, 51);
    expect(outputs.map(o => o.out)).toEqual([{ kind: 'tap', side: -1 }]);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it('dedo segurando que arrasta 50 px aos 1200 ms: passos param, modo não muda', () => {
    const { pointers, outputs } = setup();
    pointers.down(1, 10, 'down', 1, 100, 100);
    vi.advanceTimersByTime(1200);
    pointers.move(1, 150, 100);
    vi.advanceTimersByTime(2000);
    pointers.up(1, 150, 100);
    expect(outputs.map(o => o.out)).toEqual([
      { kind: 'hold-step', side: 1 },
      { kind: 'hold-step', side: 1 },
    ]);
  });

  it('dois dedos em assentos diferentes não se afetam', () => {
    const { pointers, outputs } = setup();
    const o: SeatOrientation = 'left';
    pointers.down(1, 10, o, -1, 100, 100); // segura no assento 10
    pointers.down(2, 20, 'right', 1, 300, 300); // desliza no assento 20
    pointers.move(2, 300, 260);
    vi.advanceTimersByTime(500);
    pointers.up(2, 300, 250);
    pointers.up(1, 100, 100);
    expect(outputs.map(x => [x.seat, x.out])).toEqual([
      [10, { kind: 'hold-step', side: -1 }],
      [20, { kind: 'mode', axis: 'side', step: 1 }],
    ]);
  });
});

describe('C4.3 vida e contador param no 0', () => {
  it('o ajuste anda só até o 0; no 0, tirar não faz nada', () => {
    expect(flooredDelta(3, -5)).toBe(-3);
    expect(flooredDelta(0, -1)).toBe(0);
    expect(flooredDelta(1, -1)).toBe(-1);
    expect(flooredDelta(0, 5)).toBe(5);
  });
});
