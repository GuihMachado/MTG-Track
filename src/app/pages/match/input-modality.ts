/**
 * Modalidade de entrada (pacote Mesa: leitura e acessibilidade).
 * Tab, setas, Enter ou Espaço ligam `data-input="keyboard"` no `<html>`;
 * qualquer toque ou clique tira a marca. O anel de foco da mesa só aparece
 * com a marca, inclusive em tela de toque com teclado.
 */
export type Modality = 'keyboard' | 'pointer';

const KEYBOARD_KEYS = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', ' ']);

/** A modalidade que o evento indica, ou null se ele não diz nada (outras teclas). */
export function modalityOf(event: { type: string; key?: string }): Modality | null {
  if (event.type === 'pointerdown') return 'pointer';
  if (event.type === 'keydown' && event.key !== undefined && KEYBOARD_KEYS.has(event.key)) return 'keyboard';
  return null;
}

/** Observa o documento e mantém a marca em `root`; devolve quem desliga e limpa. */
export function watchInputModality(doc: Document, root: HTMLElement = doc.documentElement): () => void {
  const apply = (event: Event) => {
    const modality = modalityOf(event as KeyboardEvent);
    if (modality === 'keyboard') root.dataset['input'] = 'keyboard';
    else if (modality === 'pointer') delete root.dataset['input'];
  };
  doc.addEventListener('keydown', apply, true);
  doc.addEventListener('pointerdown', apply, true);
  return () => {
    doc.removeEventListener('keydown', apply, true);
    doc.removeEventListener('pointerdown', apply, true);
    delete root.dataset['input'];
  };
}
