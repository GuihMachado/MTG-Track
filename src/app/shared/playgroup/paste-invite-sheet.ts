import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BrnDialogRef } from '@spartan-ng/brain/dialog';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { lucideLink, lucideTriangleAlert } from '@ng-icons/lucide';
import { inviteTokenFrom } from './playgroup-choice';
import { lockScrollWhileOpen } from '../screen/scroll-lock';

/**
 * "Tenho um link de convite" (decisão colar-link-no-vazio): cola o link (ou
 * só o código) e leva à página do convite, onde aparece o nome do playgroup
 * antes de entrar.
 */
@Component({
  selector: 'app-paste-invite-sheet',
  imports: [NgIcon, HlmIcon],
  providers: [provideIcons({ lucideLink, lucideTriangleAlert })],
  template: `
    <form class="sheet" (submit)="$event.preventDefault(); go(link.value)">
      <span class="grabber" aria-hidden="true"></span>
      <div>
        <h2>Entrar por convite</h2>
        <p class="mt-1.5">Cole o link que te mandaram. Você vê o nome do playgroup antes de entrar.</p>
      </div>
      <div class="grid gap-[7px]">
        <label class="label-caps" for="invite-link">Link do convite</label>
        <div class="field-well" [class.invalid]="!!error()">
          <ng-icon hlm size="17px" class="field-icon" name="lucideLink" aria-hidden="true" />
          <input #link id="invite-link" class="field-input mono" type="text" inputmode="url" autocomplete="off"
                 placeholder="https://…/convite/…" (input)="error.set(null)"
                 [attr.aria-invalid]="!!error()" [attr.aria-describedby]="error() ? 'invite-error' : null" />
        </div>
        @if (error(); as message) {
          <p id="invite-error" class="err"><ng-icon hlm name="lucideTriangleAlert" class="!size-3.5" />{{ message }}</p>
        }
      </div>
      <button type="submit" class="btn-primary go">Ver convite</button>
    </form>
  `,
  styles: `
    .sheet { position: relative; display: flex; flex-direction: column; gap: 16px; }
    .grabber { width: 40px; height: 4px; border-radius: 99px; background: var(--hairline-strong); margin: 0 auto 4px; }
    h2 { font-size: 18px; font-weight: 600; letter-spacing: -.01em; padding-right: 32px; }
    p { font-size: 14px; line-height: 1.5; color: var(--foreground-muted); }
    .mono { font-family: var(--font-mono); font-size: 13px; }
    .err { display: flex; gap: 6px; align-items: center; font-size: 12.5px; color: var(--danger); }
    .go { height: 50px; border-radius: 999px; font-size: 15px; font-weight: 600; }
    @media (min-width: 1024px) { .grabber { display: none; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasteInviteSheet {
  /** A página de trás não rola com a folha aberta (só com a chave entradaApp). */
  private readonly scrollLocked = lockScrollWhileOpen();

  private ref = inject(BrnDialogRef);
  private router = inject(Router);
  protected readonly error = signal<string | null>(null);

  protected go(pasted: string): void {
    const token = inviteTokenFrom(pasted);
    if (!token) {
      this.error.set('Isso não parece um link de convite. Cole o link inteiro que te mandaram.');
      return;
    }
    this.ref.close();
    this.router.navigate(['/convite', token]);
  }
}
