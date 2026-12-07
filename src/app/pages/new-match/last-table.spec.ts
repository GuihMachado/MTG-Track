import { MatchDto } from '../../models/match.models';
import { DeckOption } from '../../models/collection.models';
import { gapAnnouncement, gapText, lastTable, lastTableLabel } from './last-table';

const users = [
  { id: 1, name: 'Ana', avatar: null },
  { id: 2, name: 'Bruno', avatar: null },
  { id: 3, name: 'Carla', avatar: null },
  { id: 4, name: 'Guilherme', avatar: null },
];

const deck = (id: string, ownerId: number, name: string): DeckOption => ({
  id, name, commanderName: name, commanderArtUrl: null, colors: [], owner: { id: ownerId, name: users[ownerId - 1]!.name },
});

const decks = [deck('d1', 1, 'Krenko Goblins'), deck('d2', 2, 'Atraxa'), deck('d3', 3, 'Edgar'), deck('d4', 4, 'Ur-Dragon')];

function player(rowId: number, userId: number, deckId: string | null, commander: string, deckName = commander) {
  return {
    id: rowId,
    colors: 'R',
    commander,
    user: { id: userId, name: users[userId - 1]!.name },
    deck: deckId ? { id: deckId, name: deckName, owner: { id: userId, name: users[userId - 1]!.name } } : null,
  };
}

function match(extra: Partial<MatchDto> = {}): MatchDto {
  return {
    id: 50,
    matchDate: '2026-12-06T20:00:00Z',
    matchTime: 60,
    isFun: false,
    winner: { id: 1, name: 'Ana' },
    closedAt: '2026-12-06T21:00:00Z',
    playersConnection: [
      player(11, 1, 'd1', 'Krenko, Mob Boss', 'Krenko Goblins'),
      player(12, 2, 'd2', "Atraxa, Praetors' Voice"),
      player(13, 3, 'd3', 'Edgar Markov'),
      player(14, 4, 'd4', 'The Ur-Dragon'),
    ],
    ...extra,
  } as MatchDto;
}

describe('lastTable', () => {
  it('sem partida anterior não há cartão', () => {
    expect(lastTable(null, users, decks)).toBeNull();
    expect(lastTable(match({ playersConnection: [] }), users, decks)).toBeNull();
  });

  it('a ordem dos lugares vem do tableState, e a vida também', () => {
    const table = lastTable(match({
      tableState: { startingLife: 30, seats: [2, 1, 3, 4].map(userId => ({ userId })) as any },
    }), users, decks)!;
    expect(table.seats.map(s => s.userId)).toEqual([2, 1, 3, 4]);
    expect(table.seats.map(s => s.deckId)).toEqual(['d2', 'd1', 'd3', 'd4']);
    expect(table.startingLife).toBe(30);
    expect(table.lines[0]).toMatchObject({ commander: 'Atraxa', player: 'Bruno', left: false });
  });

  it('sem tableState, vale a ordem dos ids (a de criação) e vida 40', () => {
    const shuffled = match();
    shuffled.playersConnection = [...shuffled.playersConnection].reverse();
    const table = lastTable(shuffled, users, decks)!;
    expect(table.seats.map(s => s.userId)).toEqual([1, 2, 3, 4]);
    expect(table.startingLife).toBe(40);
  });

  it('deck emprestado volta igual: o deck é de outra conta', () => {
    const lent = match();
    lent.playersConnection[3] = player(14, 4, 'd2', "Atraxa, Praetors' Voice");
    lent.playersConnection[1] = player(12, 2, 'd4', 'The Ur-Dragon');
    const table = lastTable(lent, users, decks)!;
    expect(table.seats[3]).toEqual({ userId: 4, deckId: 'd2' });
  });

  it('jogador que saiu do playgroup volta como assento vazio marcado, e riscado no cartão', () => {
    const table = lastTable(match(), users.filter(u => u.id !== 2), decks)!;
    expect(table.seats[1]).toEqual({ userId: null, deckId: null, gap: { kind: 'saiu', name: 'Bruno' } });
    expect(table.lines[1]!.left).toBe(true);
  });

  it('deck que não existe mais volta com o jogador e a marca', () => {
    const table = lastTable(match(), users, decks.filter(d => d.id !== 'd1'))!;
    expect(table.seats[0]).toEqual({ userId: 1, deckId: null, gap: { kind: 'deck', deckName: 'Krenko Goblins' } });
    const gone = match();
    gone.playersConnection[0] = player(11, 1, null, 'Krenko, Mob Boss');
    expect(lastTable(gone, users, decks)!.seats[0]!.gap).toEqual({ kind: 'deck', deckName: 'Krenko' });
  });

  it('4Fun não é repetido: o resultado não carrega o 4Fun', () => {
    const table = lastTable(match({ isFun: true }), users, decks)!;
    expect('isFun' in table).toBe(false);
    expect(table.seats).toHaveLength(4);
  });

  it('textos: nome acessível, linha do assento e anúncio', () => {
    const table = lastTable(match(), users.filter(u => u.id !== 2), decks)!;
    expect(lastTableLabel(table)).toBe(
      'Repetir a última mesa: Krenko de Ana, Bruno não está mais no playgroup, Edgar Markov de Carla e The Ur-Dragon de Guilherme, com 40 de vida',
    );
    expect(gapText({ kind: 'saiu', name: 'Bruno' }, 'Magicria')).toBe('Bruno não está mais no Magicria');
    expect(gapText({ kind: 'deck', deckName: 'Krenko' }, 'Magicria')).toBe('O deck Krenko não existe mais. Escolha outro.');
    expect(gapAnnouncement({ kind: 'saiu', name: 'Bruno' }, 2, 'Magicria')).toBe('Assento 2: Bruno não está mais no Magicria. Escolha outro jogador.');
  });

  it('nomes longos cortam com reticências no cartão', () => {
    const long = match();
    long.playersConnection[2] = { ...player(13, 3, 'd3', 'Maximiliano Bartolomeu de Albuquerque'), user: { id: 3, name: 'Maximiliano Bartolomeu de Albuquerque QA' } };
    const line = lastTable(long, users, decks)!.lines[2]!;
    expect(line.player.length).toBeLessThanOrEqual(14);
    expect(line.player.endsWith('…')).toBe(true);
    expect(line.fullPlayer).toBe('Maximiliano Bartolomeu de Albuquerque QA');
  });
});
