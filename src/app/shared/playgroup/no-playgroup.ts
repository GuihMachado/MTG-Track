import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { lucideLibraryBig, lucidePlus, lucidePrinter, lucideSearch, lucideTicket, lucideUsers } from '@ng-icons/lucide';
import { PlaygroupService } from './playgroup.service';

/** Título de cada tela de jogo, para o vazio dizer onde a pessoa está. */
const TITLES: Record<string, string> = {
  dashboard: 'Home',
  play: 'Nova partida',
  matchs: 'Partidas',
  ranking: 'Ranking',
  estatisticas: 'Estatísticas',
  rules: 'Regras da Casa',
};

/**
 * Estado vazio das telas de jogo para quem não está em nenhum playgroup
 * (RF-009): explica e oferece Criar playgroup e Tenho um link de convite.
 * Entra no lugar da tela pela rota (canMatch), sob demanda.
 */
@Component({
  selector: 'app-no-playgroup',
  imports: [NgIcon, HlmIcon, HlmButtonImports],
  providers: [provideIcons({ lucideLibraryBig, lucidePlus, lucidePrinter, lucideSearch, lucideTicket, lucideUsers })],
  template: `
    <section class="container-page wrap">
      <div>
        <p class="label-caps">Sem playgroup</p>
        <h1 class="title-screen mt-1.5">{{ title() }}</h1>
      </div>
      <div class="empty plate">
        <span class="empty-icon"><ng-icon hlm name="lucideUsers" class="!size-7" /></span>
        <h2>Você ainda não está em um playgroup</h2>
        <p>Partidas, ranking, estatísticas e Regras da Casa ficam dentro de um playgroup — o grupo com quem você joga.
           Crie o seu ou entre pelo link que alguém te mandou.</p>
        <div class="actions">
          <button type="button" class="btn-primary act" (click)="playgroups.requestCreate()">
            <ng-icon hlm name="lucidePlus" class="!size-4 text-accent" />Criar playgroup
          </button>
          <button type="button" hlmBtn variant="outline" class="act" (click)="playgroups.requestPasteInvite()">
            <ng-icon hlm name="lucideTicket" class="!size-4" />Tenho um link de convite
          </button>
        </div>
        <div class="still">
          <span><ng-icon hlm name="lucideLibraryBig" class="!size-[13px]" />Coleção</span>
          <span><ng-icon hlm name="lucidePrinter" class="!size-[13px]" />Proxies</span>
          <span><ng-icon hlm name="lucideSearch" class="!size-[13px]" />Buscar carta</span>
        </div>
        <p class="fine">Isso aqui continua funcionando sem playgroup.</p>
      </div>
    </section>
  `,
  styles: `
    .wrap { display: grid; gap: 16px; padding-top: 1.25rem; }
    .empty { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px; padding: 26px 22px 24px; border-radius: 22px; margin-top: 4px; }
    .empty-icon { display: grid; place-items: center; width: 64px; height: 64px; border-radius: 20px; color: var(--accent); background: rgb(var(--accent-rgb) / .08); border: 1px solid var(--accent-line); box-shadow: 0 16px 30px -16px rgb(var(--accent-rgb) / .6); }
    h2 { font-size: 19px; font-weight: 600; letter-spacing: -.01em; line-height: 1.22; }
    .empty p { font-size: 14px; line-height: 1.55; color: var(--foreground-muted); max-width: 340px; }
    .actions { display: grid; gap: 10px; width: 100%; max-width: 340px; margin-top: 6px; }
    .act { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 50px; border-radius: 999px; font-size: 15px; font-weight: 600; }
    .still { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 6px; }
    .still span { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding-inline: 10px; border-radius: 999px; font-size: 12.5px; color: var(--foreground-muted); background: var(--glass); border: 1px solid var(--hairline); }
    .empty .fine { font-size: 12.5px; color: var(--foreground-subtle); }
    @media (min-width: 1024px) {
      .empty { width: 100%; max-width: 560px; margin: 40px auto 0; padding: 44px 40px 34px; }
      .actions { grid-template-columns: 1fr 1fr; max-width: none; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NoPlaygroup {
  protected playgroups = inject(PlaygroupService);
  private router = inject(Router);

  protected readonly title = computed(() => {
    const first = this.router.url.split(/[/?#]/)[1] ?? '';
    return TITLES[first] ?? 'Playgroup';
  });
}
