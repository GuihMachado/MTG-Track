import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { lucideLogIn, lucideUnlink, lucideUserPlus } from '@ng-icons/lucide';
import { firstValueFrom } from 'rxjs';
import { PlaygroupApiService } from '../../services/playgroup-api.service';
import { PlaygroupService } from '../../shared/playgroup/playgroup.service';
import { playgroupMark } from '../../shared/playgroup/playgroup-choice';
import { NotificationService } from '../../shared/notification/notification.service';
import { EntradaAppFlag } from '../../shared/entrada-app.flag';

type State = 'loading' | 'invalid' | 'signed-in' | 'signed-out';

/**
 * Página do link de convite (RF-005), aberta logado ou não. Mostra o nome do
 * playgroup e: logado, pede confirmação; deslogado, oferece entrar ou criar
 * conta guardando o convite para o fim do caminho; inválido (renovado,
 * apagado, inventado), a mesma mensagem sem revelar nada (FX-005).
 */
@Component({
  selector: 'app-invite',
  imports: [NgIcon, HlmIcon, HlmButtonImports],
  providers: [provideIcons({ lucideLogIn, lucideUnlink, lucideUserPlus })],
  templateUrl: './invite.html',
  styleUrl: './invite.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Invite implements OnInit {
  /** :token da rota. */
  private readonly route = inject(ActivatedRoute);
  protected token(): string {
    return this.route.snapshot.paramMap.get('token') ?? '';
  }

  private api = inject(PlaygroupApiService);
  private playgroups = inject(PlaygroupService);
  private notify = inject(NotificationService);
  /** Chave entradaApp: "e-mail" com hífen nos textos (docs/ux/entrada-app.md, Textos). */
  protected entrada = inject(EntradaAppFlag);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  protected readonly state = signal<State>('loading');
  protected readonly name = signal('');
  protected readonly userName = signal('');
  protected readonly joining = signal(false);
  protected readonly mark = playgroupMark;

  async ngOnInit(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const signedIn = !!localStorage.getItem('auth-token');
    this.userName.set(localStorage.getItem('user-name') ?? '');
    // Chegou aqui logado: o convite pendente (se havia) já cumpriu o papel.
    if (signedIn) this.playgroups.clearPendingInvite();

    try {
      const { name } = await firstValueFrom(this.api.previewInvite(this.token()));
      this.name.set(name);
      this.state.set(signedIn ? 'signed-in' : 'signed-out');
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 404) {
        this.playgroups.clearPendingInvite();
        this.state.set('invalid');
        return;
      }
      this.notify.apiError(error, { fallback: 'Não deu para abrir o convite. Tente de novo.' });
      this.state.set('invalid');
    }
  }

  protected async accept(): Promise<void> {
    if (this.joining()) return;
    this.joining.set(true);
    try {
      const outcome = await this.playgroups.join(this.token());
      if (outcome === 'invalid') {
        this.state.set('invalid');
        return;
      }
      // Com partida aberta a mesa continua sendo o lugar dela (EC-002).
      this.router.navigateByUrl(outcome === 'kept-match' ? '/match' : '/dashboard');
    } catch (error) {
      this.notify.apiError(error, { fallback: 'Não deu para entrar no playgroup. Tente de novo.' });
    } finally {
      this.joining.set(false);
    }
  }

  protected later(): void {
    this.router.navigateByUrl('/dashboard');
  }

  /** "Já tenho conta": login e volta aqui para confirmar. */
  protected signIn(): void {
    this.playgroups.setPendingInvite(this.token(), false);
    this.router.navigateByUrl('/');
  }

  /** "Criar conta": o fim do cadastro (criar PIN) já aceita o convite. */
  protected signUp(): void {
    this.playgroups.setPendingInvite(this.token(), true);
    this.router.navigateByUrl('/register');
  }

  protected home(): void {
    this.router.navigateByUrl(localStorage.getItem('auth-token') ? '/dashboard' : '/');
  }
}
