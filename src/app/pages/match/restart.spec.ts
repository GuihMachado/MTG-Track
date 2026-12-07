import { describe, expect, it } from 'vitest';
import { emptyCounters } from './counters';
import { CommanderDamage } from './commander-damage';
import { restartCopy, restartSeats } from './restart';

describe('C6.2 recomeçar a partida', () => {
  it('confirmação com o texto do copy deck', () => {
    expect(restartCopy(40)).toEqual({
      title: 'Recomeçar a partida?',
      body: 'Todos voltam a 40 de vida. Contadores, dano de comandante e turno zeram.',
      confirm: 'Recomeçar',
      cancel: 'Continuar a partida',
    });
    expect(restartCopy(30).body).toBe('Todos voltam a 30 de vida. Contadores, dano de comandante e turno zeram.');
  });

  it('todos na vida inicial, contadores e dano zerados, turno 1', () => {
    const before: { id: number; name: string; life: number; poison: number; counters: ReturnType<typeof emptyCounters>; commanderDamage: CommanderDamage }[] = [
      { id: 1, name: 'Ana', life: 12, poison: 4, counters: { ...emptyCounters(), energy: 3 }, commanderDamage: { 2: 9 } },
      { id: 2, name: 'Bruno', life: -2, poison: 10, counters: emptyCounters(), commanderDamage: {} },
    ];
    const { seats, turn } = restartSeats(before, 40);
    expect(turn).toBe(1);
    expect(seats).toEqual([
      { id: 1, name: 'Ana', life: 40, poison: 0, counters: emptyCounters(), commanderDamage: {} },
      { id: 2, name: 'Bruno', life: 40, poison: 0, counters: emptyCounters(), commanderDamage: {} },
    ]);
    expect(before[0].life).toBe(12);
  });
});
