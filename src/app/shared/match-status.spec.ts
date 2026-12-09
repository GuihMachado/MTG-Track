import { describe, expect, it } from 'vitest';
import { MatchDto } from '../models/match.models';
import { commanderRecord, deckRecord, isClosedWithoutWinner, isOpen, winStreak } from './match-status';

const ME = { id: 1, name: 'Ana' };
const BRUNO = { id: 2, name: 'Bruno' };
const CLOSED = '2026-12-07T20:00:00.000Z';

let id = 1;
function match(winner: typeof ME | null, closedAt: string | null | undefined, commander = 'Atraxa'): MatchDto {
  return {
    id: id++,
    matchDate: '2026-12-07T19:00:00.000Z',
    matchTime: 40,
    isFun: false,
    winner,
    closedAt,
    playersConnection: [
      { id: id++, user: ME, commander, colors: 'W' },
      { id: id++, user: BRUNO, commander: 'Krenko', colors: 'R' },
    ],
  };
}

describe('partida aberta × fechada sem vencedor', () => {
  it('aberta é só a sem closedAt e sem vencedor', () => {
    expect(isOpen(match(null, null))).toBe(true);
    expect(isOpen(match(null, undefined))).toBe(true); // API antiga, sem o campo
    expect(isOpen(match(null, CLOSED))).toBe(false);
    expect(isOpen(match(ME, CLOSED))).toBe(false);
    expect(isOpen(match(ME, undefined))).toBe(false); // API antiga com vencedor
  });

  it('fechada sem vencedor exige closedAt', () => {
    expect(isClosedWithoutWinner(match(null, CLOSED))).toBe(true);
    expect(isClosedWithoutWinner(match(null, null))).toBe(false);
    expect(isClosedWithoutWinner(match(BRUNO, CLOSED))).toBe(false);
  });
});

describe('placar do painel com uma partida fechada sem vencedor', () => {
  // Da mais recente para trás, como o painel recebe.
  const history = [match(null, CLOSED), match(ME, CLOSED), match(ME, CLOSED), match(BRUNO, CLOSED)];

  it('não conta vitória nem derrota no placar do commander', () => {
    expect(commanderRecord(history, ME.id, 'Atraxa')).toEqual({ wins: 2, losses: 1, rate: 67 });
  });

  it('não soma nem interrompe a sequência', () => {
    expect(winStreak(history, ME.id)).toBe(2);
    expect(winStreak([match(ME, CLOSED), match(null, CLOSED), match(ME, CLOSED)], ME.id)).toBe(2);
  });

  it('nem aparece como "em andamento" no filtro de abertas', () => {
    expect(history.filter(isOpen)).toHaveLength(0);
    expect([...history, match(null, null)].filter(isOpen)).toHaveLength(1);
  });
});

describe('placar pelo deck (H.3.3)', () => {
  function withDeck(winner: typeof ME | null, deckId: string | null): MatchDto {
    const m = match(winner, CLOSED, 'Edgar Markov');
    m.playersConnection[0].deck = deckId ? { id: deckId, name: 'Edgar', owner: ME } : null;
    return m;
  }
  const history = [
    withDeck(ME, 'deck-a'),
    withDeck(BRUNO, 'deck-a'),
    withDeck(ME, 'deck-b'),
    withDeck(ME, null),
    { ...withDeck(null, 'deck-a'), closedAt: null },
  ];

  it('conta só as partidas com o deck no assento, com vencedor', () => {
    expect(deckRecord(history, ME.id, 'deck-a')).toEqual({ wins: 1, losses: 1, rate: 50 });
    expect(deckRecord(history, ME.id, 'deck-b')).toEqual({ wins: 1, losses: 0, rate: 100 });
  });

  it('o mesmo comandante pelo nome soma tudo, inclusive sem vínculo', () => {
    expect(commanderRecord(history, ME.id, 'Edgar Markov')).toEqual({ wins: 3, losses: 1, rate: 75 });
  });

  it('o deck de outro assento não conta', () => {
    const m = withDeck(BRUNO, null);
    m.playersConnection[1].deck = { id: 'deck-a', name: 'Edgar', owner: BRUNO };
    expect(deckRecord([m], ME.id, 'deck-a')).toEqual({ wins: 0, losses: 0, rate: 0 });
  });
});
