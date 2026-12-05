import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIcon } from '@spartan-ng/helm/icon';
import {
  lucideChartColumn,
  lucideCrown,
  lucideHouse,
  lucideLibraryBig,
  lucidePrinter,
  lucideScrollText,
  lucideSearch,
  lucideSwords,
  lucideUser,
} from '@ng-icons/lucide';
import { ProfileService } from '../profile/profile.service';
import { NAV_GROUPS } from '../nav/nav-items';
import { PlaygroupSwitcher } from '../playgroup/playgroup-switcher';

/**
 * Menu lateral do desktop (≥1024px): a mesma lista da folha do celular, mas
 * sempre aberta e agrupada. Abaixo de 1024px o componente nem aparece — a
 * folha do header continua sendo o menu.
 */
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, NgIcon, HlmIcon, PlaygroupSwitcher],
  providers: [
    provideIcons({
      lucideChartColumn,
      lucideCrown,
      lucideHouse,
      lucideLibraryBig,
      lucidePrinter,
      lucideScrollText,
      lucideSearch,
      lucideSwords,
      lucideUser,
    }),
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sidebar {
  protected profile = inject(ProfileService);
  protected readonly groups = NAV_GROUPS;
}
