import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'theme';

/**
 * Cor da barra de status e do chrome do navegador por tema: o fundo do topo da
 * tela (`--background`), não a cor da marca. O tema é escolhido no app, não no
 * sistema, então a meta é trocada aqui em vez de duas metas com `media`.
 */
const THEME_COLOR: Record<Theme, string> = { dark: '#06050B', light: '#FAF8FF' };

/**
 * Tema do Grimório: dark é o padrão (tokens em :root), light é override (:root.light).
 * A classe `dark`/`light` no <html> também alimenta as variantes `dark:` do preset Spartan.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private platformId = inject(PLATFORM_ID);

  readonly theme = signal<Theme>('dark');

  init(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const saved = localStorage.getItem(STORAGE_KEY);
    this.apply(saved === 'light' ? 'light' : 'dark');
  }

  toggle(): void {
    this.apply(this.theme() === 'dark' ? 'light' : 'dark');
  }

  private apply(theme: Theme): void {
    this.theme.set(theme);
    if (!isPlatformBrowser(this.platformId)) return;
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
    localStorage.setItem(STORAGE_KEY, theme);
  }
}
