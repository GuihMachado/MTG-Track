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
 * couber. Uma palavra maior que uma linha do meio quebra com hífen e continua
 * na linha seguinte; as reticências só aparecem na última.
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
    // Palavra maior que uma linha que não é a última: quebra com hífen e o
    // resto desce. O "…" só aparece na última linha. Ficam ao menos 2 letras
    // de cada lado do hífen (decisão hifen-duas-letras).
    if (measure(words[i]!) > max) {
      const word = words[i]!;
      let k = word.length - 2;
      while (k > 2 && measure(`${word.slice(0, k)}-`) > max) k--;
      // Palavra curta ou linha estreita demais até para "Xy-": corta a palavra ali, sem estourar.
      if (k < 2 || measure(`${word.slice(0, k)}-`) > max) {
        lines.push(fitText(word, max, measure));
        i++;
        continue;
      }
      lines.push(`${word.slice(0, k)}-`);
      words[i] = word.slice(k);
      continue;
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
