import { isClosedTableError, pendingOpenTable } from './pending-open-table';

function storage(data: Record<string, string>) {
  return { getItem: (key: string) => data[key] ?? null };
}

const seat = (userId: number, life: number) => ({ userId, seatColor: 'W', life, poison: 0 });

function stored(extra: Record<string, unknown>) {
  return JSON.stringify({ matchId: 7, seats: [seat(1, 33), seat(2, 40)], ...extra });
}

describe('pendingOpenTable', () => {
  it('mesa mudada depois do último salvamento vai ao servidor', () => {
    const pending = pendingOpenTable(storage({
      matchId: '7',
      'match-seats': stored({ updatedAt: 2000, syncedAt: 1000, turn: 4 }),
      'match-starting-life': '30',
    }));
    expect(pending?.matchId).toBe(7);
    expect(pending?.tableState.startingLife).toBe(30);
    expect(pending?.tableState.turn).toBe(4);
    expect(pending?.tableState.seats.map(s => [s.userId, s.life])).toEqual([[1, 33], [2, 40]]);
    expect(pending?.tableState.seats[0]!.counters).toBeDefined();
  });

  it('nunca salva (sem syncedAt) conta como pendente', () => {
    expect(pendingOpenTable(storage({ matchId: '7', 'match-seats': stored({ updatedAt: 5 }) }))).not.toBeNull();
  });

  it('assentos de outra partida são ignorados', () => {
    expect(pendingOpenTable(storage({
      matchId: '8',
      'match-seats': stored({ updatedAt: 2000, syncedAt: 1000 }),
    }))).toBeNull();
  });

  it('sem vida inicial guardada usa 40; turno inválido vale 1', () => {
    const pending = pendingOpenTable(storage({
      matchId: '7',
      'match-seats': stored({ updatedAt: 2000, turn: 'x' }),
    }));
    expect(pending?.tableState.startingLife).toBe(40);
    expect(pending?.tableState.turn).toBe(1);
  });

  it('mesa marcada como sincronizada envia mesmo assim (o servidor pode estar atrás)', () => {
    expect(pendingOpenTable(storage({
      matchId: '7',
      'match-seats': stored({ updatedAt: 1000, syncedAt: 1000 }),
    }))?.matchId).toBe(7);
    expect(pendingOpenTable(storage({
      matchId: '7',
      'match-seats': stored({ updatedAt: 900, syncedAt: 1000 }),
    }))?.matchId).toBe(7);
  });

  it('sem matchId, sem assentos ou com JSON quebrado não envia', () => {
    expect(pendingOpenTable(storage({ 'match-seats': stored({ updatedAt: 2000 }) }))).toBeNull();
    expect(pendingOpenTable(storage({ matchId: '7' }))).toBeNull();
    expect(pendingOpenTable(storage({ matchId: '7', 'match-seats': '{quebrado' }))).toBeNull();
    expect(pendingOpenTable(storage({ matchId: '7', 'match-seats': JSON.stringify({ matchId: 7, seats: [], updatedAt: 9 }) }))).toBeNull();
  });
});

describe('isClosedTableError', () => {
  it('400 de partida encerrada ou não encontrada libera a partida nova', () => {
    expect(isClosedTableError({ status: 400, error: { message: 'Esta partida já foi encerrada.' } })).toBe(true);
    expect(isClosedTableError({ status: 400, error: { message: 'Partida não encontrada.' } })).toBe(true);
  });

  it('outros erros seguram', () => {
    expect(isClosedTableError({ status: 0 })).toBe(false);
    expect(isClosedTableError({ status: 500, error: { message: 'Esta partida já foi encerrada.' } })).toBe(false);
    expect(isClosedTableError({ status: 400, error: { message: 'Mesa inválida.' } })).toBe(false);
    expect(isClosedTableError(null)).toBe(false);
  });
});
