import { DestroyRef, PLATFORM_ID, Signal, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/** O mesmo corte do menu lateral e da barra do desktop (styles.css). */
export const DESKTOP_QUERY = '(min-width: 1024px)';

/**
 * `true` a partir de 1024px, e acompanha o redimensionamento. Para quando o
 * desktop muda a ESTRUTURA da tela (abas que viram colunas), não só o estilo
 * — estilo continua sendo trabalho do CSS. Chamar em contexto de injeção.
 */
export function injectDesktop(): Signal<boolean> {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return signal(false);

  const query = window.matchMedia(DESKTOP_QUERY);
  const desktop = signal(query.matches);
  const update = (event: MediaQueryListEvent) => desktop.set(event.matches);

  query.addEventListener('change', update);
  inject(DestroyRef).onDestroy(() => query.removeEventListener('change', update));

  return desktop.asReadonly();
}
