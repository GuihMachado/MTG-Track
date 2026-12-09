import { Component, inject, signal, viewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { AuthService } from '../../services/auth-service';
import { InlineError, NotificationService } from '../../shared/notification/notification.service';
import { AnalyticsService } from '../../shared/analytics/analytics.service';
import { SessionService } from '../../shared/session/session.service';
import { INVALID_INVITE, PlaygroupService } from '../../shared/playgroup/playgroup.service';
import { isValidPin, isWeakPin } from '../../shared/forms/pin-rules';
import { fieldMessage, PIN_MISMATCH_MESSAGE } from '../../shared/forms/validation-messages';
import { PinField } from '../../shared/pin-field/pin-field';
import { FormError } from '../../shared/forms/form-error';
import { EntradaAppFlag } from '../../shared/entrada-app.flag';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { merge } from 'rxjs';

/**
 * Criar o PIN próprio, logo depois de entrar com o PIN do email. Dois passos
 * numa fileira só (digitar e confirmar): doze casas numa tela de celular ficam
 * apertadas. Só sai daqui com o PIN criado — a sessão abre no fim, sem pedir
 * login de novo.
 */
@Component({
  selector: 'app-set-pin',
  imports: [ReactiveFormsModule, HlmSpinnerImports, PinField, FormError],
  templateUrl: './set-pin.html',
  styleUrl: './set-pin.css',
})
export class SetPin {
  protected readonly pin = new FormControl('', { nonNullable: true });
  protected readonly confirm = new FormControl('', { nonNullable: true });

  protected step = signal<1 | 2>(1);
  protected error = signal<string | null>(null);
  protected saving = signal(false);

  private field = viewChild(PinField);

  /** Chave entradaApp: o erro da API fica escrito acima do botão, sem o aviso. */
  protected entrada = inject(EntradaAppFlag);
  /** Erro da última tentativa; some quando a pessoa mexe num campo ou envia de novo. */
  protected apiError = signal<InlineError | null>(null);

  private authService = inject(AuthService);
  private notify = inject(NotificationService);
  private analytics = inject(AnalyticsService);
  private router = inject(Router);
  private session = inject(SessionService);
  private playgroups = inject(PlaygroupService);

  /** O guard da rota garante o passe; o nome só cumprimenta. */
  protected readonly name = this.session.pinSetup()?.name ?? '';

  constructor() {
    merge(this.pin.valueChanges, this.confirm.valueChanges)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.apiError.set(null));
  }

  protected next(): void {
    if (this.step() === 1) this.choose();
    else this.save();
  }

  protected back(): void {
    this.pin.setValue('');
    this.confirm.setValue('');
    this.error.set(null);
    this.step.set(1);
  }

  /** Passo 1: o PIN novo. Fraco não passa para a confirmação. */
  protected choose(): void {
    const value = this.pin.value;
    if (!isValidPin(value)) {
      this.error.set(fieldMessage('pin', { pinLength: true }));
      return;
    }
    if (isWeakPin(value)) {
      this.error.set(fieldMessage('pin', { pinWeak: true }));
      this.field()?.reset();
      return;
    }
    this.error.set(null);
    this.step.set(2);
  }

  /** Passo 2: a confirmação. Bateu, grava e abre a sessão. */
  protected save(): void {
    if (this.saving()) return;

    if (this.confirm.value !== this.pin.value) {
      this.error.set(PIN_MISMATCH_MESSAGE);
      this.field()?.reset();
      return;
    }

    const setup = this.session.pinSetup();
    if (!setup) {
      this.router.navigate(['/']);
      return;
    }

    this.error.set(null);
    this.apiError.set(null);
    this.saving.set(true);

    this.authService.setPin(this.pin.value, setup.token).subscribe({
      next: data => {
        this.saving.set(false);
        this.analytics.track('pin_criado', {});
        this.session.signIn(data);
        this.notify.success(`PIN criado. Bem-vindo, ${data.user.name}!`, {
          description: 'Da próxima vez, entre com ele.',
        });
        void this.finishInvite();
      },
      error: error => {
        this.saving.set(false);

        // O passe de 15 min venceu: o PIN do email ainda vale, é só entrar de novo.
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.session.clearPinSetup();
          this.notify.warning('O tempo para criar o PIN acabou.', {
            description: `Entre de novo com o PIN do ${this.entrada.ligada() ? 'e-mail' : 'email'}.`,
          });
          this.router.navigate(['/']);
          return;
        }

        // A API recusou o PIN (regra que o front não conhece): volta ao passo 1.
        if (error instanceof HttpErrorResponse && error.status === 400) {
          this.back();
          this.error.set(this.notify.messageFrom(error, 'Escolha outro PIN.'));
          return;
        }

        const fallback = 'Não foi possível criar o PIN agora.';
        if (this.entrada.ligada()) {
          this.apiError.set(this.notify.inlineError(error, { fallback }));
          return;
        }
        this.notify.apiError(error, { fallback });
      },
    });
  }

  /**
   * Fim do cadastro: com convite pendente aceito ("Criar conta" no convite),
   * entra no playgroup antes de abrir a Home (CA-005.4). Convite que deixou de
   * valer no caminho cai no vazio com o aviso do FX-005 (EC-012). Pendente de
   * quem escolheu "Entrar" volta à página do convite para confirmar.
   */
  private async finishInvite(): Promise<void> {
    const invite = this.playgroups.pendingInvite();
    if (!invite) {
      this.router.navigate(['/dashboard']);
      return;
    }
    if (!invite.accepted) {
      this.router.navigate(['/convite', invite.token]);
      return;
    }
    this.playgroups.clearPendingInvite();
    try {
      const outcome = await this.playgroups.join(invite.token);
      if (outcome === 'invalid') this.notify.warning(INVALID_INVITE.title, { description: INVALID_INVITE.description });
    } catch (error) {
      this.notify.apiError(error, { fallback: 'Não deu para entrar no playgroup do convite.' });
    }
    this.router.navigate(['/dashboard']);
  }
}
