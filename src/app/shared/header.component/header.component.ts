import { Component, ElementRef, inject, input, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { BrnSheetImports } from '@spartan-ng/brain/sheet';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIcon } from '@spartan-ng/helm/icon';
import {
  lucideChartColumn,
  lucideChevronDown,
  lucideUsers,
  lucideCrown,
  lucideLibraryBig,
  lucideHouse,
  lucideLogOut,
  lucideMenu,
  lucideMoon,
  lucidePlay,
  lucidePrinter,
  lucideScrollText,
  lucideSearch,
  lucideSun,
  lucideSwords,
  lucideUser,
  lucideUserCog,
} from '@ng-icons/lucide';
import { ThemeService } from '../theme/theme.service';
import { ProfileService } from '../profile/profile.service';
import { SessionService } from '../session/session.service';
import { NAV_ITEMS } from '../nav/nav-items';
import { PlaygroupSwitcher } from '../playgroup/playgroup-switcher';
import { PlaygroupService } from '../playgroup/playgroup.service';

@Component({
  selector: 'app-header',
  imports: [
    BrnSheetImports,
    HlmSheetImports,
    HlmSeparatorImports,
    HlmDropdownMenuImports,
    RouterLink,
    RouterLinkActive,
    NgIcon,
    HlmIcon,
    PlaygroupSwitcher
  ],
  providers: [
    provideIcons({
      lucideChartColumn,
      lucideChevronDown,
      lucideUsers,
      lucideCrown,
      lucideLibraryBig,
      lucideSwords,
      lucideHouse,
      lucideLogOut,
      lucideSun,
      lucideMoon,
      lucidePlay,
      lucidePrinter,
      lucideScrollText,
      lucideMenu,
      lucideSearch,
      lucideUser,
      lucideUserCog,
    }),
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
  host: {
    '[class.desktop-only]': 'desktopOnly()',
    '(document:keydown)': 'focusSearch($event)',
  },
})
export class HeaderComponent {
  /** Home: o header fica sobre a arte do commander, sem barra nenhuma. */
  overArt = input(false);
  /**
   * Telas que no celular desenham o próprio cabeçalho (detalhe de deck,
   * fichário…) ainda ganham a barra no desktop, ao lado do menu lateral.
   */
  desktopOnly = input(false);

  private searchInput = viewChild<ElementRef<HTMLInputElement>>('search');

  protected theme = inject(ThemeService);
  protected profile = inject(ProfileService);
  // Template chama session.confirmSignOut() direto: o header não decide nada
  // sobre a saída, só oferece o botão.
  protected session = inject(SessionService);
  // Nome do playgroup ativo na barra do celular (pílula que abre o menu).
  protected playgroups = inject(PlaygroupService);
  private router = inject(Router);

  /**
   * Buscar carta entra no menu — era um FAB na home, que a Levitação tirou de
   * lá para o rodapé pertencer só a "nova partida". E "Jogar" saiu: levava para
   * a mesma /play da pílula da home, que está a um toque daqui.
   */
  protected readonly navItems = NAV_ITEMS;

  protected goToProfile(): void {
    this.router.navigate(['/profile']);
  }

  /**
   * Busca da barra do desktop: leva o termo para Buscar carta, que lê o
   * `?busca=` e roda a mesma busca do campo dela. Só carta — deck e jogador
   * não têm busca no app.
   */
  protected searchCard(input: HTMLInputElement): void {
    const term = input.value.trim();
    if (!term) return;
    this.router.navigate(['/cards'], { queryParams: { busca: term } });
    input.value = '';
    input.blur();
  }

  /** Ctrl/⌘ + K leva o foco para a busca, como em todo app de desktop. */
  protected focusSearch(event: KeyboardEvent): void {
    if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey)) return;
    const input = this.searchInput()?.nativeElement;
    if (!input || input.offsetParent === null) return;
    event.preventDefault();
    input.focus();
  }
}
