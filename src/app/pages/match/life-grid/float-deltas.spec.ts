import { describe, expect, it } from 'vitest';
import { FLOAT_WINDOW_MS, FLOAT_WINDOW_SEAT_MS, markLeaving, removeFloat, undoFloat, undoStillValid, UNDONE_MS, upsertFloat, type LifeFloat } from './float-deltas';

describe('float-deltas', () => {
  it('cria um float novo quando o assento não tem nenhum ativo', () => {
    const list = upsertFloat([], 1, 1, 10);
    expect(list).toEqual([{ key: 10, seatId: 1, kind: 'life', amount: 1, leaving: false }]);
  });

  it('agrega toques no float ativo do mesmo assento', () => {
    let list = upsertFloat([], 1, 1, 10);
    list = upsertFloat(list, 1, 1, 11);
    list = upsertFloat(list, 1, 1, 12);
    expect(list).toEqual([{ key: 10, seatId: 1, kind: 'life', amount: 3, leaving: false }]);
  });

  it('assentos diferentes têm floats independentes', () => {
    let list = upsertFloat([], 1, 1, 10);
    list = upsertFloat(list, 2, -1, 11);
    expect(list).toHaveLength(2);
    expect(list.find(f => f.seatId === 2)?.amount).toBe(-1);
  });

  it('soma que zera remove o float (+1 depois -1)', () => {
    let list = upsertFloat([], 1, 1, 10);
    list = upsertFloat(list, 1, -1, 11);
    expect(list).toEqual([]);
  });

  it('float em saída não recebe mais toques: nasce um novo', () => {
    let list = upsertFloat([], 1, 2, 10);
    list = markLeaving(list, 1);
    list = upsertFloat(list, 1, 1, 11);
    expect(list).toHaveLength(2);
    expect(list.find(f => f.key === 10)).toMatchObject({ amount: 2, leaving: true });
    expect(list.find(f => f.key === 11)).toMatchObject({ amount: 1, leaving: false });
  });

  it('markLeaving só afeta o float ativo do assento pedido', () => {
    const list: LifeFloat[] = [
      { key: 1, seatId: 1, kind: 'life', amount: 3, leaving: false },
      { key: 2, seatId: 2, kind: 'life', amount: -2, leaving: false },
    ];
    const next = markLeaving(list, 1);
    expect(next.find(f => f.key === 1)?.leaving).toBe(true);
    expect(next.find(f => f.key === 2)?.leaving).toBe(false);
  });

  it('golpe de comandante não se mistura com o aviso de vida do mesmo assento', () => {
    let list = upsertFloat([], 1, -1, 10);
    list = upsertFloat(list, 1, -3, 11, 'cmd-taken');
    list = upsertFloat(list, 1, -2, 12, 'cmd-taken');
    expect(list).toEqual([
      { key: 10, seatId: 1, kind: 'life', amount: -1, leaving: false },
      { key: 11, seatId: 1, kind: 'cmd-taken', amount: -5, leaving: false },
    ]);
  });

  it('markLeaving fecha só o tipo pedido', () => {
    let list = upsertFloat([], 1, -1, 10);
    list = upsertFloat(list, 1, 4, 11, 'cmd-dealt');
    list = markLeaving(list, 1, 'cmd-dealt');
    expect(list.find(f => f.kind === 'life')?.leaving).toBe(false);
    expect(list.find(f => f.kind === 'cmd-dealt')?.leaving).toBe(true);
  });

  it('removeFloat tira só a key pedida', () => {
    const list: LifeFloat[] = [
      { key: 1, seatId: 1, kind: 'life', amount: 3, leaving: true },
      { key: 2, seatId: 1, kind: 'life', amount: 1, leaving: false },
    ];
    expect(removeFloat(list, 1)).toEqual([{ key: 2, seatId: 1, kind: 'life', amount: 1, leaving: false }]);
  });
});

describe('C4.4 variação da mesa centrada no assento', () => {
  it('fica 6 s (a mesa de hoje segue com 2,5 s) e o "desfeito" fica 2 s', () => {
    expect(FLOAT_WINDOW_SEAT_MS).toBe(6000);
    expect(FLOAT_WINDOW_MS).toBe(2500);
    expect(UNDONE_MS).toBe(2000);
  });

  it('acumula guardando o valor de antes do total', () => {
    let list = upsertFloat([], 1, -1, 10, 'life', { mode: 'life', before: 40 });
    list = upsertFloat(list, 1, -1, 11, 'life', { mode: 'life', before: 39 });
    list = upsertFloat(list, 1, -5, 12, 'life', { mode: 'life', before: 38 });
    expect(list).toEqual([{ key: 10, seatId: 1, kind: 'life', amount: -7, leaving: false, mode: 'life', before: 40 }]);
  });

  it('modos diferentes do mesmo assento não somam na mesma variação', () => {
    let list = upsertFloat([], 1, 1, 10, 'life', { mode: 'life', before: 40 });
    list = upsertFloat(list, 1, 1, 11, 'life', { mode: 'poison', before: 0 });
    expect(list).toHaveLength(2);
  });

  it('um toque desfaz o total inteiro: devolve o valor de antes e marca "desfeito"', () => {
    let list = upsertFloat([], 1, -1, 10, 'life', { mode: 'life', before: 40 });
    list = upsertFloat(list, 1, -6, 11, 'life', { mode: 'life', before: 39 });
    const { list: after, undo } = undoFloat(list, 10);
    expect(undo).toEqual({ seatId: 1, mode: 'life', amount: -7, before: 40 });
    expect(after[0]!.undone).toBe(true);
    // Já desfeita: um segundo toque não desfaz de novo.
    expect(undoFloat(after, 10).undo).toBeNull();
    // Um toque novo depois do desfeito começa outra variação.
    const next = upsertFloat(after, 1, 1, 12, 'life', { mode: 'life', before: 40 });
    expect(next.filter(f => !f.undone)).toEqual([{ key: 12, seatId: 1, kind: 'life', amount: 1, leaving: false, mode: 'life', before: 40 }]);
  });

  it('variação da mesa de hoje (sem modo) não se desfaz', () => {
    expect(undoFloat(upsertFloat([], 1, 1, 10), 10).undo).toBeNull();
  });
});

describe('CR1.9 desfazer depois de mudança por fora', () => {
  it('vale enquanto o assento está no valor que a variação deixou', () => {
    expect(undoStillValid({ before: 40, amount: -7 }, 33)).toBe(true);
  });
  it('Recomeçar (vida de volta a 40) invalida o desfazer de −7 a partir de 40', () => {
    expect(undoStillValid({ before: 40, amount: -7 }, 40)).toBe(false);
  });
  it('variação sem "antes" (mesa antiga) segue como era', () => {
    expect(undoStillValid({ before: undefined, amount: 3 }, 12)).toBe(true);
  });
});

describe('CR2.1 variação velha depois de mudança por fora', () => {
  it('toque depois de Recomeçar começa outra variação em vez de somar na velha', () => {
    let list = upsertFloat([], 1, -3, 1, 'life', { mode: 'life', before: 40 }); // 40 → 37
    list = upsertFloat(list, 1, -1, 2, 'life', { mode: 'life', before: 40 }); // Recomeçar: 40 → 39
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ key: 2, amount: -1, before: 40 });
  });
  it('toques seguidos sem mudança por fora continuam somando', () => {
    let list = upsertFloat([], 1, -3, 1, 'life', { mode: 'life', before: 40 });
    list = upsertFloat(list, 1, -1, 2, 'life', { mode: 'life', before: 37 });
    expect(list).toEqual([expect.objectContaining({ key: 1, amount: -4, before: 40 })]);
  });
  it('dano de comandante trocado por fora invalida o desfazer', () => {
    expect(undoStillValid({ before: 0, amount: 5 }, 8)).toBe(false);
    expect(undoStillValid({ before: 0, amount: 5 }, 5)).toBe(true);
  });
});
