import { describe, expect, it } from 'vitest';
import { fitText, wrapText } from './label-fit';

/** Cada caractere mede 10. */
const measure = (text: string) => text.length * 10;

describe('label-fit', () => {
  it('fitText devolve o texto inteiro quando cabe', () => {
    expect(fitText('Ana', 30, measure)).toBe('Ana');
  });

  it('fitText corta pela largura, com reticências, e não por contagem', () => {
    expect(fitText('Maximiliano Bartolomeu', 60, measure)).toBe('Maxim…');
    expect(measure(fitText('Maximiliano Bartolomeu', 60, measure))).toBeLessThanOrEqual(60);
  });

  it('fitText não deixa espaço antes das reticências', () => {
    expect(fitText('Ana Maria Souza', 50, measure)).toBe('Ana…');
  });

  it('wrapText usa uma linha quando cabe', () => {
    expect(wrapText('Bruno QA', [100, 100], measure)).toEqual(['Bruno QA']);
  });

  it('wrapText quebra entre palavras e corta a última linha', () => {
    expect(wrapText('Maximiliano Bartolomeu de Albuquerque QA', [120, 120], measure)).toEqual([
      'Maximiliano',
      'Bartolomeu…',
    ]);
  });

  it('wrapText respeita a largura de cada linha', () => {
    const lines = wrapText('Toque para limpar', [60, 110], measure);
    expect(lines).toEqual(['Toque', 'para limpar']);
  });

  it('wrapText quebra uma palavra maior que a linha e usa as duas linhas', () => {
    expect(wrapText('Abcdefghijkl', [50, 50], measure)).toEqual(['Abcd-', 'efgh…']);
  });

  it('wrapText não põe reticências no meio quando a palavra longa vem antes de outra', () => {
    const lines = wrapText('Maximiliano Souza', [60, 60], measure);
    expect(lines).toEqual(['Maxim-', 'ilian…']);
    expect(lines[0]).not.toContain('…');
    expect(lines.every(l => measure(l) <= 60)).toBe(true);
  });

  it('wrapText leva o resto da palavra quebrada para a segunda linha quando cabe', () => {
    expect(wrapText('Abcdefg Hi', [50, 90], measure)).toEqual(['Abcd-', 'efg Hi']);
  });

  it('wrapText deixa ao menos 2 letras de cada lado do hífen', () => {
    // Hífen mais estreito que uma letra, como na fonte de verdade: sem a regra,
    // sairia 'Abcd-' e 'e' sozinho.
    const narrowHyphen = (text: string) => text.replace(/-/g, '').length * 10 + (text.split('-').length - 1) * 5;
    expect(wrapText('Abcde', [48, 48], narrowHyphen)).toEqual(['Abc-', 'de']);
    expect(wrapText('Abc Def', [25, 50], measure)).toEqual(['A…', 'Def']);
  });

  it('wrapText com linha estreita demais para o hífen não estoura a largura', () => {
    const lines = wrapText('Abc Def', [15, 50], measure);
    expect(lines).toEqual(['…', 'Def']);
  });
});
