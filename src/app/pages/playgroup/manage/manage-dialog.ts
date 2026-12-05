import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { lucideArrowRightLeft, lucideCheck, lucideCrown, lucideShield, lucideTrash2, lucideTriangleAlert } from '@ng-icons/lucide';
import { PlaygroupMemberView } from '../../../models/playgroup.models';
import { playgroupMark } from '../../../shared/playgroup/playgroup-choice';
import { playgroupNameError } from '../create-sheet/create-sheet';
import { deleteNameMatches } from './manage-rules';

export type ManageDialogContext =
  | { kind: 'remove'; member: PlaygroupMemberView }
  | { kind: 'transfer'; candidates: PlaygroupMemberView[]; leaving: boolean }
  | { kind: 'only' }
  | { kind: 'delete'; name: string }
  | { kind: 'rename'; name: string };

export type ManageDialogResult =
  | { kind: 'remove'; renewInvite: boolean }
  | { kind: 'transfer'; userId: number }
  | { kind: 'only' }
  | { kind: 'delete'; confirmName: string }
  | { kind: 'rename'; name: string };

/**
 * Diálogos da gestão (mockup gestao.html): remover com renovar o link,
 * passar a posse, dono sozinho, apagar digitando o nome e renomear. Fecha
 * com o resultado; quem abriu chama a API.
 */
@Component({
  selector: 'app-manage-dialog',
  imports: [NgIcon, HlmIcon, HlmButtonImports],
  providers: [provideIcons({ lucideArrowRightLeft, lucideCheck, lucideCrown, lucideShield, lucideTrash2, lucideTriangleAlert })],
  templateUrl: './manage-dialog.html',
  styleUrl: './manage-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ManageDialog {
  private ref = inject<BrnDialogRef<ManageDialogResult | undefined>>(BrnDialogRef);
  protected readonly ctx = injectBrnDialogContext<ManageDialogContext>();
  protected readonly mark = playgroupMark;

  protected readonly renew = signal(false);
  protected readonly picked = signal<number | null>(
    this.ctx.kind === 'transfer' ? (this.ctx.candidates[0]?.id ?? null) : null,
  );
  protected readonly typed = signal(this.ctx.kind === 'rename' ? this.ctx.name : '');
  protected readonly renameError = signal<string | null>(null);

  protected readonly deleteReady = computed(() =>
    this.ctx.kind === 'delete' && deleteNameMatches(this.typed(), this.ctx.name),
  );

  protected cancel(): void {
    this.ref.close(undefined);
  }

  protected confirmRemove(): void {
    this.ref.close({ kind: 'remove', renewInvite: this.renew() });
  }

  protected confirmTransfer(): void {
    const userId = this.picked();
    if (userId !== null) this.ref.close({ kind: 'transfer', userId });
  }

  protected confirmOnly(): void {
    this.ref.close({ kind: 'only' });
  }

  protected confirmDelete(): void {
    if (this.deleteReady()) this.ref.close({ kind: 'delete', confirmName: this.typed().trim() });
  }

  protected confirmRename(): void {
    const problem = playgroupNameError(this.typed());
    this.renameError.set(problem);
    if (!problem) this.ref.close({ kind: 'rename', name: this.typed().trim() });
  }

  protected onType(value: string): void {
    this.typed.set(value);
    if (this.renameError()) this.renameError.set(playgroupNameError(value));
  }
}
