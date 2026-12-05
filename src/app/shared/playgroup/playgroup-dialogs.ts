import { ChangeDetectionStrategy, Component, effect, inject, untracked } from '@angular/core';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { PlaygroupService } from './playgroup.service';
import { PasteInviteSheet } from './paste-invite-sheet';
import { CreatePlaygroupSheet } from '../../pages/playgroup/create-sheet/create-sheet';

/**
 * Folha no celular (presa à borda de baixo), diálogo centrado no desktop —
 * as folhas de playgroup usam todas esta classe.
 */
export const PLAYGROUP_SHEET_CLASS =
  'max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:max-w-none max-lg:rounded-b-none max-lg:rounded-t-[24px] max-lg:px-[18px] max-lg:pt-2.5 max-lg:pb-[26px] lg:max-w-md';

/**
 * Atende os pedidos do PlaygroupService (seletor e estado vazio) abrindo as
 * folhas. Montado pelo shell sob demanda (@defer), fora do bundle inicial.
 */
@Component({
  selector: 'app-playgroup-dialogs',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaygroupDialogs {
  private playgroups = inject(PlaygroupService);
  private dialog = inject(HlmDialogService);
  private handledPaste = 0;
  private handledCreate = 0;

  constructor() {
    effect(() => {
      const requests = this.playgroups.pasteInviteRequests();
      if (requests <= this.handledPaste) return;
      this.handledPaste = requests;
      untracked(() => this.dialog.open(PasteInviteSheet, { contentClass: PLAYGROUP_SHEET_CLASS }));
    });
    effect(() => {
      const requests = this.playgroups.createRequests();
      if (requests <= this.handledCreate) return;
      this.handledCreate = requests;
      untracked(() => this.dialog.open(CreatePlaygroupSheet, { contentClass: PLAYGROUP_SHEET_CLASS }));
    });
  }
}
