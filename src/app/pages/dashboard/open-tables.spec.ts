import { MatchDto } from '../../models/match.models';
import {
  unlistedOutcome,
  clearLocalTable,
  commanderLine,
  localOpenTable,
  moreAriaLabel,
  moreLabel,
  openTableAge,
  openTables,
  resumeLabel,
  shortCommander,
  supportLine,
} from './open-tables';

const NAMES: Record<number, string> = { 1: 'Ana', 2: 'Bruno', 3: 'Carla', 4: 'Guilherme' };
const COMMANDERS: Record<number, string> = {
  1: "Atraxa, Praetors' Voice",
  2: 'Krenko, Mob Boss',
  3: 'Edgar Markov',
  4: 'The Ur-Dragon',
};

function match(id: number, users: number[], extra: Partial<MatchDto> = {}): MatchDto {
  return {
    id,
    matchDate: '2026-12-07T20:00:00.000Z',
    matchTime: 0,
    isFun: false,
    winner: null,
    closedAt: null,
    playersConnection: users.map((userId, index) => ({
      id: id * 10 + index,
      colors: 'W',
      commander: COMMANDERS[userId]!,
      user: { id: userId, name: NAMES[userId]! },
    })),
    ...extra,
  } as MatchDto;
}

function storage(data: Record<string, string>) {
  return { getItem: (key: string) => data[key] ?? null };
}

describe('textos do cartão', () => {
  it('comandante curto: antes da vírgula, até 14 caracteres', () => {
    expect(shortCommander("Atraxa, Praetors' Voice")).toBe('Atraxa');
    expect(shortCommander('The Ur-Dragon')).toBe('The Ur-Dragon');
    expect(shortCommander('Maximiliano Bartolomeu')).toBe('Maximiliano B…');
    expect(shortCommander('Maximiliano B…').length).toBeLessThanOrEqual(14);
  });

  it('linha de comandantes mostra no máximo 6', () => {
    const seats = Array.from({ length: 7 }, (_, i) => ({ userId: i, name: `P${i}`, commander: `C${i}` }));
    expect(commanderLine(seats)).toBe('C0 · C1 · C2 · C3 · C4 · C5');
  });

  it('tempo: minutos, horas e dias', () => {
    const now = new Date('2026-12-07T21:00:00').getTime();
    expect(openTableAge(now - 35 * 60000, now)).toBe('há 35 min');
    expect(openTableAge(now - 80 * 60000, now)).toBe('há 1 h 20 min');
    expect(openTableAge(now - 120 * 60000, now)).toBe('há 2 h');
    expect(openTableAge(new Date('2026-12-06T10:00:00').getTime(), now)).toBe('desde ontem');
    expect(openTableAge(new Date('2026-12-03T10:00:00').getTime(), now)).toBe('desde 3 dez');
  });

  it('linha de apoio, nome acessível e "mais mesas"', () => {
    const now = Date.now();
    const card = { matchId: 1, startedAt: now - 35 * 60000, source: 'server' as const, seats: [1, 2, 3, 4].map(id => ({ userId: id, name: NAMES[id]!, commander: COMMANDERS[id]! })) };
    expect(supportLine(card, now)).toBe('4 jogadores · há 35 min');
    expect(resumeLabel(card)).toBe('Voltar à mesa de 4 jogadores: Atraxa, Krenko, Edgar Markov e The Ur-Dragon');
    expect(moreLabel(1)).toBe('Mais 1 mesa aberta');
    expect(moreLabel(2)).toBe('Mais 2 mesas abertas');
    expect(moreAriaLabel(1)).toBe('Ver a outra mesa aberta em Partidas');
    expect(moreAriaLabel(2)).toBe('Ver as outras 2 mesas abertas em Partidas');
  });
});

describe('localOpenTable', () => {
  const snapshot = match(7, [1, 2, 3, 4]);

  it('monta o cartão com a fotografia e a ordem dos lugares do celular', () => {
    const card = localOpenTable(storage({
      matchId: '7',
      'match-start': '1000',
      'match-snapshot': JSON.stringify(snapshot),
      'match-seats': JSON.stringify({ matchId: 7, seats: [{ userId: 3 }, { userId: 1 }, { userId: 4 }, { userId: 2 }] }),
    }));
    expect(card?.source).toBe('local');
    expect(card?.startedAt).toBe(1000);
    expect(card?.seats.map(s => s.userId)).toEqual([3, 1, 4, 2]);
  });

  it('sem a fotografia da mesma partida, ou com ela encerrada, não há cartão', () => {
    const seats = JSON.stringify({ matchId: 7, seats: [{ userId: 1 }] });
    expect(localOpenTable(storage({ matchId: '7', 'match-seats': seats }))).toBeNull();
    expect(localOpenTable(storage({ matchId: '8', 'match-snapshot': JSON.stringify(snapshot), 'match-seats': seats }))).toBeNull();
    expect(localOpenTable(storage({ matchId: '7', 'match-seats': seats, 'match-snapshot': JSON.stringify({ ...snapshot, winner: { id: 1, name: 'Ana' } }) }))).toBeNull();
    expect(localOpenTable(storage({ matchId: '7', 'match-snapshot': '{quebrado' }))).toBeNull();
  });

  it('sem match-seats da partida a mesa não está neste celular: sem cartão', () => {
    expect(localOpenTable(storage({ matchId: '7', 'match-snapshot': JSON.stringify(snapshot) }))).toBeNull();
    expect(localOpenTable(storage({
      matchId: '7',
      'match-snapshot': JSON.stringify(snapshot),
      'match-seats': JSON.stringify({ matchId: 6, seats: [{ userId: 1 }] }),
    }))).toBeNull();
  });

  it('sem match-start, o início é o da partida', () => {
    const card = localOpenTable(storage({
      matchId: '7',
      'match-snapshot': JSON.stringify(snapshot),
      'match-seats': JSON.stringify({ matchId: 7, seats: [{ userId: 1 }, { userId: 2 }, { userId: 3 }, { userId: 4 }] }),
    }));
    expect(card?.startedAt).toBe(new Date(snapshot.matchDate).getTime());
  });
});

describe('openTables', () => {
  const local = { matchId: 7, startedAt: 1, source: 'local' as const, seats: [3, 1, 4, 2].map(id => ({ userId: id, name: NAMES[id]!, commander: COMMANDERS[id]! })) };

  it('antes da lista (ou sem rede), vale a mesa do celular', () => {
    expect(openTables(null, null, local)).toEqual({ card: local, others: 0, unlistedLocal: null });
    expect(openTables(null, null, null).card).toBeNull();
  });

  it('a mais recente vira o cartão e as outras são contadas', () => {
    const view = openTables([match(9, [1, 2]), match(7, [1, 2, 3, 4]), match(8, [1, 3])], null, local);
    expect(view.card?.matchId).toBe(9);
    expect(view.card?.source).toBe('server');
    expect(view.others).toBe(2);
    expect(view.unlistedLocal).toBeNull();
  });

  it('mesma partida do celular: mantém a ordem dos lugares do celular', () => {
    const view = openTables([match(7, [1, 2, 3, 4])], null, local);
    expect(view.card?.seats.map(s => s.userId)).toEqual([3, 1, 4, 2]);
    expect(view.card?.source).toBe('server');
  });

  it('partida do servidor sem a mesa do celular usa a ordem do tableState', () => {
    const withTable = match(9, [1, 2, 3], { tableState: { startingLife: 40, seats: [{ userId: 2 }, { userId: 3 }, { userId: 1 }] as any } });
    expect(openTables([withTable], null, null).card?.seats.map(s => s.userId)).toEqual([2, 3, 1]);
  });

  it('mesa do celular fora da lista segue no cartão e vai conferir no servidor', () => {
    // Fechada com vencedor, de outro playgroup ou sem a pessoa sentada: a lista não decide.
    const closed = openTables([match(7, [1, 2, 3, 4], { winner: { id: 1, name: 'Ana' }, closedAt: 'x' })], null, local);
    expect(closed.card).toBe(local);
    expect(closed.unlistedLocal).toBe(local);
    expect(closed.others).toBe(0);
    const missing = openTables([], null, local);
    expect(missing.card).toBe(local);
    expect(missing.unlistedLocal).toBe(local);
  });

  it('mesa do celular fora da lista conta as abertas da lista como outras', () => {
    const view = openTables([match(9, [1, 2]), match(8, [1, 3])], null, local);
    expect(view.card).toBe(local);
    expect(view.others).toBe(2);
    expect(view.unlistedLocal).toBe(local);
  });

  it('partida com encerramento na fila não ganha cartão nem aviso', () => {
    expect(openTables(null, 7, local).card).toBeNull();
    const view = openTables([match(7, [1, 2, 3, 4]), match(5, [1, 2])], 7, local);
    expect(view.card?.matchId).toBe(5);
    expect(view.others).toBe(0);
    expect(view.unlistedLocal).toBeNull();
  });
});

describe('clearLocalTable', () => {
  it('apaga as chaves da mesa', () => {
    const removed: string[] = [];
    clearLocalTable({ removeItem: key => void removed.push(key) });
    expect(removed).toEqual(expect.arrayContaining(['matchId', 'match-start', 'match-seats', 'match-starting-life', 'match-snapshot']));
  });
});

describe('unlistedOutcome', () => {
  it('partida aberta no servidor: a mesa do celular fica', () => {
    expect(unlistedOutcome({ match: match(7, [1, 2]) })).toBe('manter');
  });

  it('partida fechada: apaga e avisa', () => {
    expect(unlistedOutcome({ match: match(7, [1, 2], { winner: { id: 1, name: 'Ana' }, closedAt: 'x' }) })).toBe('apagar-e-avisar');
  });

  it('404 (não existe mais ou a pessoa não a vê) e 400 de encerrada: apaga calado', () => {
    expect(unlistedOutcome({ error: { status: 404, error: { message: 'Match not found' } } })).toBe('apagar');
    expect(unlistedOutcome({ error: { status: 400, error: { message: 'Partida já encerrada.' } } })).toBe('apagar');
  });

  it('sem rede, 401, 5xx ou outro 400: não mexe', () => {
    for (const status of [0, 401, 500, 503]) {
      expect(unlistedOutcome({ error: { status } })).toBe('manter');
    }
    expect(unlistedOutcome({ error: { status: 400, error: { message: 'Partida inválida.' } } })).toBe('manter');
    expect(unlistedOutcome({ error: null })).toBe('manter');
  });
});
