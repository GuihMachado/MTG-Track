/**
 * Recomeçar a partida (mesa nova): o texto da confirmação e o que muda na
 * mesa. Puro, para o spec conferir valores e copy deck.
 */
import { CounterMap, emptyCounters } from './counters';
import { CommanderDamage } from './commander-damage';

export interface RestartCopy {
  title: string;
  body: string;
  confirm: string;
  cancel: string;
}

/** Copy deck, seção "Recomeçar". */
export function restartCopy(startingLife: number): RestartCopy {
  return {
    title: 'Recomeçar a partida?',
    body: `A partida atual é descartada e uma nova começa com os mesmos jogadores e decks, todos com ${startingLife} de vida.`,
    confirm: 'Recomeçar',
    cancel: 'Continuar a partida',
  };
}

interface ResettableSeat {
  life: number;
  poison: number;
  counters: CounterMap;
  commanderDamage: CommanderDamage;
}

/** Todos na vida inicial, contadores e dano zerados; o turno volta ao 1. */
export function restartSeats<T extends ResettableSeat>(seats: readonly T[], startingLife: number): { seats: T[]; turn: number } {
  return {
    seats: seats.map(s => ({ ...s, life: startingLife, poison: 0, counters: emptyCounters(), commanderDamage: {} })),
    turn: 1,
  };
}
