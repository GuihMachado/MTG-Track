import { describe, expect, it } from 'vitest';
import { outCause, outReasonLabel, revived, shortName } from './seat-out';
import { commanderSources } from './seat-mode';

const names: Record<number, string> = { 7: 'Krenko, Tin Street Kingpin', 8: 'Atraxa, Praetors\' Voice' };

describe('C5.3 assento fora: três gatilhos e a volta', () => {
  it('vida 0, veneno 10 ou 21 de um comandante põem o assento fora', () => {
    expect(outCause({ life: 0 })).toEqual({ kind: 'life' });
    expect(outCause({ life: 12, poison: 10 })).toEqual({ kind: 'poison' });
    expect(outCause({ life: 19, commanderDamage: { 7: 21 } })).toEqual({ kind: 'commander', sourceId: 7 });
    expect(outCause({ life: 1, poison: 9, commanderDamage: { 7: 20, 8: 20 } })).toBeNull();
  });

  it('o motivo sai como no copy deck', () => {
    const label = (seat: Parameters<typeof outCause>[0]) => outReasonLabel(outCause(seat)!, seat, id => names[id]);
    expect(label({ life: -3 })).toBe('Vida −3');
    expect(label({ life: 12, poison: 10 })).toBe('10 de veneno');
    expect(label({ life: 19, commanderDamage: { 7: 21 } })).toBe('21 de Krenko');
  });

  it('nome curto: antes da vírgula, até 12 caracteres', () => {
    expect(shortName('Atraxa, Praetors\' Voice')).toBe('Atraxa');
    expect(shortName('The Ur-Dragon')).toBe('The Ur-Drago…');
    expect(shortName(null, 'Bruno')).toBe('Bruno');
  });

  it('"Voltar ao jogo" devolve 1 de vida e tira veneno e comandante do letal', () => {
    expect(revived({ life: -4, poison: 0, commanderDamage: {} })).toEqual({ life: 1, poison: 0, commanderDamage: {} });
    expect(revived({ life: 12, poison: 10, commanderDamage: { 7: 21, 8: 3 } })).toEqual({
      life: 12,
      poison: 9,
      commanderDamage: { 7: 20, 8: 3 },
    });
    const seats: Parameters<typeof revived>[0][] = [{ life: 0, poison: 0, commanderDamage: {} }, { life: 5, poison: 12, commanderDamage: { 7: 24 } }];
    for (const seat of seats) {
      expect(outCause(revived(seat))).toBeNull();
    }
  });

  it('o assento fora some do ciclo de comandantes de origem dos outros', () => {
    const seats = [
      { id: 1, out: false },
      { id: 2, out: true },
      { id: 3, out: false },
      { id: 4, out: false },
    ];
    expect(commanderSources(seats, 1)).toEqual([3, 4]);
    expect(commanderSources(seats, 4)).toEqual([1, 3]);
  });
});
