/**
 * Selos do assento em até 2 linhas (pacote Mesa: leitura e acessibilidade).
 * Puro: recebe as larguras medidas no navegador e devolve quantos selos ficam
 * à mostra; os outros viram um selo "+N" no fim.
 */
export interface BadgeRoom {
  /** Largura de cada selo, na ordem. */
  widths: readonly number[];
  /** Largura da linha. */
  available: number;
  /** Quantas linhas cabem (1 ou 2). */
  lines: number;
  /** Espaço entre selos na mesma linha. */
  gap: number;
  /** Largura do selo "+N". */
  moreWidth: number;
}

/** Quantas linhas os selos ocupam, quebrando como o flex-wrap. */
export function badgeLines(widths: readonly number[], available: number, gap: number): number {
  let lines = 0;
  let x = 0;
  for (const w of widths) {
    if (lines === 0 || x + gap + w > available) {
      lines++;
      x = w;
    } else {
      x += gap + w;
    }
  }
  return lines;
}

/** Quantos selos ficam à mostra; com menos que todos, o "+N" ocupa o lugar do resto. */
export function visibleBadges(room: BadgeRoom): number {
  const { widths, available, lines, gap, moreWidth } = room;
  if (badgeLines(widths, available, gap) <= lines) return widths.length;
  for (let shown = widths.length - 1; shown > 0; shown--) {
    if (badgeLines([...widths.slice(0, shown), moreWidth], available, gap) <= lines) return shown;
  }
  return 0;
}
