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

  it('wrapText corta uma palavra maior que a linha', () => {
    expect(wrapText('Abcdefghijkl', [50, 50], measure)).toEqual(['Abcd…']);
  });
});
