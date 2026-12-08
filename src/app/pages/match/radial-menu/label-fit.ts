/**
 * Corte de rótulo pela largura (pacote Mesa: leitura e acessibilidade).
 * Puro: quem mede a largura do texto é a função `measure`, injetada (canvas no
 * navegador; no SSR a rosca usa o corte por contagem).
 */
export type Measure = (text: string) => number;

/** O texto inteiro, se couber em `max`; senão o maior começo que cabe com "…". */
export function fitText(text: string, max: number, measure: Measure): string {
  if (measure(text) <= max) return text;
  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (measure(`${text.slice(0, mid).trimEnd()}…`) <= max) lo = mid;
    else hi = mid - 1;
  }
  return lo === 0 ? '…' : `${text.slice(0, lo).trimEnd()}…`;
}

/**
 * Quebra em até `widths.length` linhas, cada uma com a sua largura máxima.
 * Quebra entre palavras; a última linha leva o resto, cortada com "…" se não
 * couber. Uma palavra maior que a linha também é cortada.
 */
export function wrapText(text: string, widths: readonly number[], measure: Measure): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let i = 0;
  for (let line = 0; line < widths.length && i < words.length; line++) {
    const max = widths[line]!;
    if (line === widths.length - 1) {
      lines.push(fitText(words.slice(i).join(' '), max, measure));
      i = words.length;
      break;
    }
    let current = words[i]!;
    i++;
    while (i < words.length && measure(`${current} ${words[i]}`) <= max) {
      current = `${current} ${words[i]}`;
      i++;
    }
    lines.push(fitText(current, max, measure));
  }
  return lines;
}
