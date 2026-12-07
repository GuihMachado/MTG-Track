import { issuesAnnouncement, seatIssues } from './seat-issues';

const members = [
  { id: 1, name: 'Ana' },
  { id: 2, name: 'Bruno' },
  { id: 3, name: 'Carla' },
] as never[];

describe('seatIssues', () => {
  it('assento completo não tem falta', () => {
    expect(seatIssues([{ userId: 1, deckId: 'a' }], members)).toEqual([null]);
  });

  it('sem jogador: falta o jogador, no seletor de jogador', () => {
    const [issue] = seatIssues([{ userId: null, deckId: null }], members);
    expect(issue).toEqual({
      kind: 'jogador',
      field: 'player',
      text: 'Falta escolher o jogador',
      announce: 'Assento 1: falta escolher o jogador',
    });
  });

  it('com jogador e sem deck: falta o deck', () => {
    const issues = seatIssues([{ userId: 1, deckId: 'a' }, { userId: 2, deckId: null }, { userId: 3, deckId: null }], members);
    expect(issues[1]?.text).toBe('Falta escolher o deck');
    expect(issues[2]?.announce).toBe('Assento 3: falta escolher o deck');
  });

  it('jogador repetido marca os dois; a linha vai no de número maior', () => {
    const issues = seatIssues([{ userId: 1, deckId: 'a' }, { userId: 2, deckId: 'b' }, { userId: 1, deckId: 'c' }], members);
    expect(issues[0]).toMatchObject({ kind: 'repetido', text: '' });
    expect(issues[1]).toBeNull();
    expect(issues[2]).toMatchObject({ kind: 'repetido', field: 'player', text: 'Ana já está no assento 1' });
  });

  it('repetido sem deck: o repetido vem primeiro', () => {
    const issues = seatIssues([{ userId: 1, deckId: 'a' }, { userId: 1, deckId: null }], members);
    expect(issues[1]?.kind).toBe('repetido');
  });
});

describe('issuesAnnouncement', () => {
  it('plural e singular', () => {
    expect(issuesAnnouncement(2, 'Assento 3: falta escolher o deck')).toBe('Faltam 2 assentos. Assento 3: falta escolher o deck.');
    expect(issuesAnnouncement(1, 'Assento 2: falta escolher o jogador')).toBe('Falta 1 assento. Assento 2: falta escolher o jogador.');
  });
});
