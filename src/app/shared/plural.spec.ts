import { plural, scoreLine } from './plural';

describe('plural', () => {
  it('singular só para 1', () => {
    expect(plural(1, 'jogo', 'jogos')).toBe('1 jogo');
    expect(plural(0, 'jogo', 'jogos')).toBe('0 jogos');
    expect(plural(12, 'jogo', 'jogos')).toBe('12 jogos');
  });
});

describe('scoreLine', () => {
  it('escreve o placar por extenso', () => {
    expect(scoreLine(12, 8, 60)).toBe('12 vitórias · 8 derrotas · 60%');
  });

  it('usa o singular em 1 vitória e 1 derrota', () => {
    expect(scoreLine(1, 1, 50)).toBe('1 vitória · 1 derrota · 50%');
    expect(scoreLine(0, 3, 0)).toBe('0 vitórias · 3 derrotas · 0%');
  });
});
