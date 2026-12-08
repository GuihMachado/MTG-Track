import { describe, expect, it } from 'vitest';
import { badgeLines, visibleBadges } from './seat-badges';

describe('seat-badges', () => {
  it('badgeLines quebra como o flex-wrap', () => {
    expect(badgeLines([], 100, 8)).toBe(0);
    expect(badgeLines([40, 40], 100, 8)).toBe(1);
    expect(badgeLines([40, 40, 40], 100, 8)).toBe(2);
    expect(badgeLines([40, 40, 40, 40, 40], 100, 8)).toBe(3);
  });

  it('todos à mostra quando cabem nas linhas', () => {
    expect(visibleBadges({ widths: [40, 40, 40, 40], available: 100, lines: 2, gap: 8, moreWidth: 30 })).toBe(4);
  });

  it('o que não cabe em 2 linhas vira +N no fim', () => {
    // 5 selos de 40 numa linha de 100: 2 por linha; com o +N (30), ficam 3 à mostra.
    const shown = visibleBadges({ widths: [40, 40, 40, 40, 40], available: 100, lines: 2, gap: 8, moreWidth: 30 });
    expect(shown).toBe(3);
    expect(5 - shown).toBe(2);
  });

  it('com uma linha só, o +N divide a linha com os que cabem', () => {
    expect(visibleBadges({ widths: [40, 40, 40], available: 100, lines: 1, gap: 8, moreWidth: 30 })).toBe(1);
  });
});
