import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, effect, inject, signal, untracked } from '@angular/core';
import { isPlatformBrowser, Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import {
  lucideArrowLeft, lucideCopy, lucideCrown, lucideEllipsisVertical, lucideLink, lucideLogOut, lucidePencil,
  lucideRefreshCw, lucideShield, lucideShieldCheck, lucideShieldMinus, lucideTrash2, lucideUserMinus,
} from '@ng-icons/lucide';
import { firstValueFrom } from 'rxjs';
import { PlaygroupApiService } from '../../../services/playgroup-api.service';
import { PlaygroupDetail, PlaygroupMemberView } from '../../../models/playgroup.models';
import { PlaygroupService } from '../../../shared/playgroup/playgroup.service';
import { playgroupMark } from '../../../shared/playgroup/playgroup-choice';
import { NotificationService } from '../../../shared/notification/notification.service';
import { AnalyticsService } from '../../../shared/analytics/analytics.service';
import { inviteLink } from '../create-sheet/create-sheet';
import { ManageDialog, ManageDialogContext, ManageDialogResult } from './manage-dialog';
import { MemberAction, memberActions, sinceLabel, sortMembers, transferCandidates } from './manage-rules';

/**
 * Diálogo centrado (o mockup da gestão não usa a folha de baixo). No desktop a
 * margem do menu lateral desloca o centro para o meio da área de conteúdo.
 */
const MANAGE_DIALOG_CLASS =
  'w-[calc(100%-32px)] max-w-[460px] sm:max-w-[460px] lg:w-[460px] lg:ml-[var(--shell-left)] rounded-[22px] px-5 pt-[22px] pb-[18px]';

/** Códigos da API que querem dizer "seu papel mudou" ou "o alvo mudou" (EC-011). */
const STALE_CODES = new Set(['forbidden-role', 'owner-protected', 'owner-must-transfer', 'member-not-found']);

/**
 * Gestão do playgroup ativo (RF-006/007/008): membros e papéis, link de
 * convite, renomear, sair, transferir e apagar. Cada ação aparece só para o
 * papel que pode executá-la; a API decide de verdade.
 */
@Component({
  selector: 'app-playgroup-manage',
  imports: [NgIcon, HlmIcon, HlmButtonImports],
  providers: [provideIcons({
    lucideArrowLeft, lucideCopy, lucideCrown, lucideEllipsisVertical, lucideLink, lucideLogOut, lucidePencil,
    lucideRefreshCw, lucideShield, lucideShieldCheck, lucideShieldMinus, lucideTrash2, lucideUserMinus,
  })],
  templateUrl: './manage.html',
  styleUrl: './manage.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:click)': 'menuFor.set(null)' },
})
export class PlaygroupManage {
  private api = inject(PlaygroupApiService);
  private playgroups = inject(PlaygroupService);
  private notify = inject(NotificationService);
  private analytics = inject(AnalyticsService);
  private dialog = inject(HlmDialogService);
  private router = inject(Router);
  private location = inject(Location);
  private platformId = inject(PLATFORM_ID);

  protected readonly detail = signal<PlaygroupDetail | null>(null);
  protected readonly busy = signal(false);
  protected readonly menuFor = signal<number | null>(null);
  protected readonly viewerId = isPlatformBrowser(this.platformId) ? Number(localStorage.getItem('user-id')) || 0 : 0;
  protected readonly mark = playgroupMark;

  protected readonly role = computed(() => this.detail()?.role ?? 'member');
  protected readonly canAdmin = computed(() => this.role() !== 'member');
  protected readonly members = computed(() => sortMembers(this.detail()?.members ?? []));
  protected readonly link = computed(() => {
    const d = this.detail();
    return d && isPlatformBrowser(this.platformId) ? inviteLink(location.origin, d.inviteToken) : '';
  });

  constructor() {
    // Lê o detalhe do ativo, e de novo se o ativo mudar com a tela aberta.
    effect(() => {
      const id = this.playgroups.activeId();
      const enforced = this.playgroups.enforced();
      untracked(() => {
        if (enforced === false || (enforced && !id)) {
          this.router.navigateByUrl('/dashboard');
          return;
        }
        if (id) void this.reload(id);
      });
    });
  }

  protected since(member: PlaygroupMemberView): string {
    return sinceLabel(member, this.viewerId);
  }

  protected actionsOf(member: PlaygroupMemberView): MemberAction[] {
    return memberActions(this.role(), this.viewerId, member);
  }

  protected toggleMenu(member: PlaygroupMemberView, event: Event): void {
    event.stopPropagation();
    this.menuFor.set(this.menuFor() === member.id ? null : member.id);
  }

  protected back(): void {
    if (history.length > 1) this.location.back();
    else this.router.navigateByUrl('/dashboard');
  }

  private async reload(id = this.detail()?.id ?? this.playgroups.activeId()): Promise<void> {
    if (!id) return;
    try {
      this.detail.set(await firstValueFrom(this.api.detail(id)));
      this.scrollToInvite();
    } catch (error) {
      // not-a-member: o interceptor já avisou e trocou de playgroup.
      if (!(error instanceof HttpErrorResponse && error.status === 403 && error.error?.code === 'not-a-member')) {
        this.notify.apiError(error, { fallback: 'Não deu para abrir o playgroup.' });
      }
    }
  }

  /** Chegou por "Convidar a mesa" (/playgroup#convite): rola até o link de convite. */
  private scrollToInvite(): void {
    if (!isPlatformBrowser(this.platformId) || this.router.parseUrl(this.router.url).fragment !== 'convite') return;
    setTimeout(() => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('convite')?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /** Roda uma ação; recusa por papel desatualizado avisa e relê a tela (EC-011). */
  private async run<T>(work: () => Promise<T>, done?: (value: T) => void | Promise<void>): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      const value = await work();
      await done?.(value);
    } catch (error) {
      const code = error instanceof HttpErrorResponse ? error.error?.code : null;
      if (code && STALE_CODES.has(code)) {
        this.notify.warning(this.notify.messageFrom(error, 'Seu papel neste playgroup mudou.'), {
          description: 'A tela foi atualizada com o seu papel atual.',
        });
        await this.reload();
      } else if (!(error instanceof HttpErrorResponse && error.error?.code === 'not-a-member')) {
        this.notify.apiError(error, { fallback: 'Não deu para concluir a ação.' });
      }
    } finally {
      this.busy.set(false);
    }
  }

  private ask(context: ManageDialogContext): Promise<ManageDialogResult | undefined> {
    // Com campo de texto o foco vai para ele; nos de escolha, para o próprio diálogo.
    const autoFocus = context.kind === 'delete' || context.kind === 'rename' ? 'first-tabbable' : 'first-heading';
    const ref = this.dialog.open(ManageDialog, { context, contentClass: MANAGE_DIALOG_CLASS, autoFocus });
    return firstValueFrom(ref.closed$) as Promise<ManageDialogResult | undefined>;
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.link());
      this.analytics.track('convite_compartilhado', { meio: 'copiar' });
      this.notify.success('Link copiado', { description: 'Mande para quem vai jogar.' });
    } catch {
      this.notify.warning('Não deu para copiar', { description: 'Segure o link para copiar à mão.' });
    }
  }

  protected renew(): void {
    const d = this.detail();
    if (!d) return;
    void this.run(() => firstValueFrom(this.api.renewInvite(d.id)), ({ inviteToken }) => {
      this.detail.set({ ...d, inviteToken });
      this.notify.success('Link renovado', { description: 'O link anterior parou de funcionar.' });
    });
  }

  protected async rename(): Promise<void> {
    const d = this.detail();
    if (!d) return;
    const result = await this.ask({ kind: 'rename', name: d.name });
    if (result?.kind !== 'rename' || result.name === d.name) return;
    void this.run(() => firstValueFrom(this.api.rename(d.id, result.name)), async ({ name }) => {
      this.detail.set({ ...d, name });
      // O seletor e a navegação leem a lista do serviço (CA-008.1).
      await this.playgroups.load();
      this.notify.success('Playgroup renomeado', { description: name });
    });
  }

  protected async act(action: MemberAction, member: PlaygroupMemberView): Promise<void> {
    this.menuFor.set(null);
    const d = this.detail();
    if (!d) return;
    if (action === 'promote' || action === 'demote') {
      const role = action === 'promote' ? 'admin' : 'member';
      void this.run(() => firstValueFrom(this.api.setRole(d.id, member.id, role)), detail => {
        this.detail.set(detail);
        this.notify.success(action === 'promote' ? `${member.name} agora é administrador` : `${member.name} voltou a membro`);
      });
      return;
    }
    if (action === 'remove') {
      const result = await this.ask({ kind: 'remove', member });
      if (result?.kind !== 'remove') return;
      void this.run(() => firstValueFrom(this.api.removeMember(d.id, member.id, result.renewInvite)), detail => {
        this.detail.set(detail);
        this.notify.success(`${member.name} saiu do playgroup`, {
          description: result.renewInvite ? 'O link de convite foi renovado.' : undefined,
        });
      });
      return;
    }
    const result = await this.ask({ kind: 'transfer', candidates: [member], leaving: false });
    if (result?.kind === 'transfer') this.transfer(result.userId);
  }

  /**
   * Passa a posse. Vindo do "Sair" (`leaving`), o dono sai logo depois, como
   * no FX-007 passo 3 (decisão B1 do H.3).
   */
  private transfer(userId: number, leaving = false): void {
    const d = this.detail();
    if (!d) return;
    void this.run(() => firstValueFrom(this.api.transfer(d.id, userId)), async detail => {
      this.detail.set(detail);
      const name = detail.members.find(m => m.id === userId)?.name ?? 'O novo dono';
      if (leaving) {
        try {
          await firstValueFrom(this.api.leave(d.id));
        } catch {
          // A posse já passou; ele ficou como administrador e pode sair de novo.
          await this.playgroups.load();
          this.notify.warning(`${name} agora é o dono`, {
            description: 'Mas não deu para sair agora. Toque em Sair de novo.',
          });
          return;
        }
        this.notify.success(`Você saiu de ${d.name}`, { description: `${name} agora é o dono.` });
        await this.playgroups.leftActive();
        return;
      }
      await this.playgroups.load();
      this.notify.success(`${name} agora é o dono`, { description: 'Você continua como administrador.' });
    });
  }

  /** Sair: membro e admin confirmam; o dono passa a posse antes, ou só pode apagar. */
  protected async leave(): Promise<void> {
    const d = this.detail();
    if (!d) return;
    if (d.role === 'owner') {
      const candidates = transferCandidates(d.members, this.viewerId);
      if (!candidates.length) {
        const only = await this.ask({ kind: 'only' });
        if (only?.kind === 'only') await this.remove();
        return;
      }
      const result = await this.ask({ kind: 'transfer', candidates, leaving: true });
      if (result?.kind === 'transfer') this.transfer(result.userId, true);
      return;
    }
    this.notify.confirm(`Sair de ${d.name}?`, () => {
      void this.run(() => firstValueFrom(this.api.leave(d.id)), async () => {
        this.notify.success(`Você saiu de ${d.name}`);
        await this.playgroups.leftActive();
      });
    }, { confirmLabel: 'Sair', description: 'Suas partidas continuam no histórico do grupo.' });
  }

  protected async remove(): Promise<void> {
    const d = this.detail();
    if (!d) return;
    const result = await this.ask({ kind: 'delete', name: d.name });
    if (result?.kind !== 'delete') return;
    void this.run(() => firstValueFrom(this.api.remove(d.id, result.confirmName)), async () => {
      this.notify.success(`${d.name} foi apagado`);
      await this.playgroups.leftActive();
    });
  }
}
