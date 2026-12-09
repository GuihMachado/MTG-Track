/**
 * Inicial de um nome de pessoa ou de grupo: o primeiro caractere inteiro, como
 * a pessoa o vê. `charAt(0)` partia o emoji ao meio e mostrava "�" (#40).
 * Letra vai em maiúscula; emoji fica como está; nome vazio vira "?".
 */
export function firstGrapheme(name: string | null | undefined): string {
  const trimmed = (name ?? '').trim();
  if (!trimmed) return '?';
  let first: string | undefined;
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    first = new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(trimmed)[Symbol.iterator]().next().value?.segment;
  }
  first ??= Array.from(trimmed)[0] ?? '?';
  return first.toUpperCase();
}
