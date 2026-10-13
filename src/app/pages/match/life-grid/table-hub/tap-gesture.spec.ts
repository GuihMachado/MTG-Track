import { describe, expect, it } from 'vitest';
import { DOUBLE_TAP_MS, TapClassifier, TapTimers } from './tap-gesture';

/** Relógio de mentira: guarda o callback pendente e dispara quando mandado. */
function fakeTimers() {
  let next: { fn: () => void; ms: number } | null = null;
  const timers: TapTimers = {
    set: (fn, ms) => {
      next = { fn, ms };
      return 1;
    },
    clear: () => {
      next = null;
    },
  };
  return {
    timers,
    pendingMs: () => next?.ms ?? null,
    fire: () => {
      const current = next;
      next = null;
      current?.fn();
    },
  };
}

describe('TapClassifier', () => {
  it('toque simples só abre quando a janela fecha', () => {
    const clock = fakeTimers();
    const calls: string[] = [];
    const tap = new TapClassifier(() => calls.push('single'), () => calls.push('double'), DOUBLE_TAP_MS, clock.timers);

    tap.tap();
    expect(calls).toEqual([]);
    expect(clock.pendingMs()).toBe(280);
    clock.fire();
    expect(calls).toEqual(['single']);
  });

  it('dois toques dentro da janela viram duplo, sem o simples', () => {
    const clock = fakeTimers();
    const calls: string[] = [];
    const tap = new TapClassifier(() => calls.push('single'), () => calls.push('double'), DOUBLE_TAP_MS, clock.timers);

    tap.tap();
    tap.tap();
    clock.fire();
    expect(calls).toEqual(['double']);
  });

  it('depois de um duplo, o próximo toque recomeça a conta', () => {
    const clock = fakeTimers();
    const calls: string[] = [];
    const tap = new TapClassifier(() => calls.push('single'), () => calls.push('double'), DOUBLE_TAP_MS, clock.timers);

    tap.tap();
    tap.tap();
    tap.tap();
    clock.fire();
    expect(calls).toEqual(['double', 'single']);
  });

  it('dispose cancela o simples pendente', () => {
    const clock = fakeTimers();
    const calls: string[] = [];
    const tap = new TapClassifier(() => calls.push('single'), () => calls.push('double'), DOUBLE_TAP_MS, clock.timers);

    tap.tap();
    tap.dispose();
    clock.fire();
    expect(calls).toEqual([]);
  });
});
