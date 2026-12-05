import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIcon } from '@spartan-ng/helm/icon';
import {
  lucideCheck,
  lucideChevronsUpDown,
  lucideCrown,
  lucideLock,
  lucidePlus,
  lucideSettings,
  lucideShield,
  lucideTicket,
  lucideUsers,
} from '@ng-icons/lucide';
import { PlaygroupService } from './playgroup.service';
import { playgroupMark } from './playgroup-choice';

/**
 * Seletor de playgroup (decisão seletor-no-topo-do-menu): o ativo com a marca
 * e, aberto, a lista "Seus playgroups" com o papel em cada um, mais Gerenciar,
 * Criar playgroup e Tenho um link de convite. Mora no topo do menu lateral
 * (desktop) e da folha do menu (celular). Some com a chave desligada.
 */
@Component({
  selector: 'app-playgroup-switcher',
  imports: [NgIcon, HlmIcon],
  providers: [
    provideIcons({
      lucideCheck,
      lucideChevronsUpDown,
      lucideCrown,
      lucideLock,
      lucidePlus,
      lucideSettings,
      lucideShield,
      lucideTicket,
      lucideUsers,
    }),
  ],
  templateUrl: './playgroup-switcher.html',
  styleUrl: './playgroup-switcher.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.in-sidebar]': "variant() === 'sidebar'",
    '(document:click)': 'closeOnOutside($event)',
    '(document:keydown.escape)': 'open.set(false)',
  },
})
export class PlaygroupSwitcher {
  /** No menu lateral a lista flutua sobre a coluna; na folha ela abre no lugar. */
  variant = input<'sidebar' | 'sheet'>('sidebar');
  /** Alguma ação levou a outra tela: a folha do celular fecha. */
  navigated = output<void>();

  protected playgroups = inject(PlaygroupService);
  private router = inject(Router);
  private host = inject(ElementRef<HTMLElement>);

  protected readonly open = signal(false);
  /** Partida aberta neste aparelho: os outros playgroups travam (EC-003). */
  protected readonly locked = signal(false);
  protected readonly mark = computed(() => playgroupMark(this.playgroups.active()?.name));
  protected readonly markOf = playgroupMark;

  protected toggle(): void {
    this.locked.set(this.playgroups.matchInProgress());
    this.open.update(v => !v);
  }

  protected choose(id: string): void {
    if (this.locked() && id !== this.playgroups.activeId()) return;
    if (this.playgroups.select(id)) {
      this.open.set(false);
      this.navigated.emit();
    }
  }

  protected manage(): void {
    this.open.set(false);
    this.navigated.emit();
    this.router.navigateByUrl('/playgroup');
  }

  protected create(): void {
    if (this.locked()) return;
    this.open.set(false);
    this.navigated.emit();
    this.playgroups.requestCreate();
  }

  protected pasteInvite(): void {
    if (this.locked()) return;
    this.open.set(false);
    this.navigated.emit();
    this.playgroups.requestPasteInvite();
  }

  protected closeOnOutside(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.open.set(false);
  }
}
