import { PlayerOption } from '../../models/user.models';

/** O que um assento precisa ter para a mesa começar. */
export interface SeatDraft {
  userId: number | null;
  deckId: string | null;
}

/** O que falta num assento, e onde: embaixo do seletor que falta. */
export interface SeatIssue {
  kind: 'jogador' | 'deck' | 'repetido';
  field: 'player' | 'deck';
  /**
   * Linha visível no assento. Vazia no primeiro assento de um jogador
   * repetido: ele fica marcado, mas a linha vai no outro.
   */
  text: string;
  /** O mesmo, dito com o número do assento, para o leitor de tela. */
  announce: string;
}

/**
 * Por assento, o que falta para começar (ou `null`): o jogador, o deck, ou
 * o jogador que já está noutro assento. Jogador repetido marca os dois; a
 * linha "Ana já está no assento 1" vai no assento de número maior.
 * Quem saiu do playgroup e deck que não existe mais vêm da última mesa
 * (`last-table.ts`) e chegam aqui como jogador ou deck vazio.
 */
export function seatIssues(seats: readonly SeatDraft[], members: readonly PlayerOption[]): (SeatIssue | null)[] {
  const firstSeat = new Map<number, number>();
  seats.forEach((seat, index) => {
    if (seat.userId !== null && !firstSeat.has(seat.userId)) firstSeat.set(seat.userId, index);
  });
  const repeated = new Set(
    seats
      .map((seat, index) => (seat.userId !== null && firstSeat.get(seat.userId) !== index ? seat.userId : null))
      .filter((id): id is number => id !== null),
  );

  return seats.map((seat, index) => {
    const number = index + 1;
    if (seat.userId === null) {
      return {
        kind: 'jogador',
        field: 'player',
        text: 'Falta escolher o jogador',
        announce: `Assento ${number}: falta escolher o jogador`,
      };
    }
    if (repeated.has(seat.userId)) {
      const first = firstSeat.get(seat.userId)!;
      const name = members.find(member => member.id === seat.userId)?.name ?? 'Esse jogador';
      if (first === index) {
        return { kind: 'repetido', field: 'player', text: '', announce: `Assento ${number}: ${name} está em mais de um assento` };
      }
      return {
        kind: 'repetido',
        field: 'player',
        text: `${name} já está no assento ${first + 1}`,
        announce: `Assento ${number}: ${name} já está no assento ${first + 1}`,
      };
    }
    if (!seat.deckId) {
      return {
        kind: 'deck',
        field: 'deck',
        text: 'Falta escolher o deck',
        announce: `Assento ${number}: falta escolher o deck`,
      };
    }
    return null;
  });
}

/** "Faltam 2 assentos. Assento 3: falta escolher o deck." */
export function issuesAnnouncement(count: number, first: string): string {
  const lead = count === 1 ? 'Falta 1 assento.' : `Faltam ${count} assentos.`;
  return `${lead} ${first.replace(/\.$/, '')}.`;
}
