import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { BrnDialogRef } from '@spartan-ng/brain/dialog';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { lucideCircleCheck, lucideCopy, lucideLink, lucideShare2, lucideTriangleAlert, lucideUsers } from '@ng-icons/lucide';
import { firstValueFrom } from 'rxjs';
import { PlaygroupApiService } from '../../../services/playgroup-api.service';
import { PlaygroupService } from '../../../shared/playgroup/playgroup.service';
import { NotificationService } from '../../../shared/notification/notification.service';
import { AnalyticsService } from '../../../shared/analytics/analytics.service';
import { lockScrollWhileOpen } from '../../../shared/screen/scroll-lock';

export const PLAYGROUP_NAME_MAX = 40;
const NAME_MESSAGE = 'O nome precisa ter de 3 a 40 caracteres.';

/** Validação do nome no campo (CA-001.3): a mesma regra da API, de 3 a 40 após aparar. */
export function playgroupNameError(value: string): string | null {
  const length = value.trim().length;
  return length < 3 || length > PLAYGROUP_NAME_MAX ? NAME_MESSAGE : null;
}

/** Link de convite que se compartilha: a página /convite/:token deste app. */
export function inviteLink(origin: string, token: string): string {
  return `${origin}/convite/${token}`;
}

/**
 * Criar playgroup (RF-001): só o nome. Ao criar, o playgroup novo fica ativo,
 * a Home dele abre por trás e a folha mostra o link para compartilhar.
 */
@Component({
  selector: 'app-create-playgroup-sheet',
  imports: [NgIcon, HlmIcon, HlmButtonImports],
  providers: [provideIcons({ lucideCircleCheck, lucideCopy, lucideLink, lucideShare2, lucideTriangleAlert, lucideUsers })],
  templateUrl: './create-sheet.html',
  styleUrl: './create-sheet.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreatePlaygroupSheet {
  /** A página de trás não rola com a folha aberta (só com a chave entradaApp). */
  private readonly scrollLocked = lockScrollWhileOpen();

  private ref = inject(BrnDialogRef);
  private api = inject(PlaygroupApiService);
  private playgroups = inject(PlaygroupService);
  private notify = inject(NotificationService);
  private analytics = inject(AnalyticsService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  protected readonly max = PLAYGROUP_NAME_MAX;
  protected readonly name = signal('');
  protected readonly error = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly created = signal<{ name: string; link: string } | null>(null);
  protected readonly canShare = isPlatformBrowser(this.platformId) && typeof navigator.share === 'function';

  protected onInput(value: string): void {
    this.name.set(value);
    // Depois do primeiro erro, a mensagem acompanha a digitação.
    if (this.error()) this.error.set(playgroupNameError(value));
  }

  protected async submit(): Promise<void> {
    if (this.saving()) return;
    const problem = playgroupNameError(this.name());
    this.error.set(problem);
    if (problem) return;

    this.saving.set(true);
    try {
      const pg = await firstValueFrom(this.api.create(this.name().trim()));
      this.analytics.track('playgroup_criado', {});
      await this.playgroups.adopt(pg.id);
      this.created.set({ name: pg.name, link: inviteLink(location.origin, pg.inviteToken) });
      // A Home do playgroup novo abre por trás da folha (decisão troca-leva-a-home).
      this.router.navigateByUrl('/dashboard', { onSameUrlNavigation: 'reload' });
    } catch (error) {
      this.notify.apiError(error, { fallback: 'Não deu para criar o playgroup. Tente de novo.' });
    } finally {
      this.saving.set(false);
    }
  }

  protected async copy(): Promise<void> {
    const link = this.created()?.link;
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      this.analytics.track('convite_compartilhado', { meio: 'copiar' });
      this.notify.success('Link copiado', { description: 'Mande para quem vai jogar.' });
    } catch {
      this.notify.warning('Não deu para copiar', { description: 'Segure o link para copiar à mão.' });
    }
  }

  protected async share(): Promise<void> {
    const created = this.created();
    if (!created) return;
    try {
      await navigator.share({ title: created.name, text: `Entra no ${created.name} no MTG Track`, url: created.link });
      this.analytics.track('convite_compartilhado', { meio: 'compartilhar' });
    } catch {
      // Compartilhamento cancelado: nada a fazer.
    }
  }

  protected close(): void {
    this.ref.close();
  }
}
