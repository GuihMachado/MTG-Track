import { Component, OnInit, PLATFORM_ID, computed, effect, inject, signal, untracked } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIconImports } from '@spartan-ng/helm/icon';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { lucideCamera, lucideKeyRound, lucideTrash2, lucideTrophy, lucideUser } from '@ng-icons/lucide';
import { Router } from '@angular/router';
import { BackButton } from '../../shared/back-button/back-button';
import { ChangePinSheet } from './change-pin-sheet/change-pin-sheet';
import { NotificationService } from '../../shared/notification/notification.service';
import { EntradaAppFlag } from '../../shared/entrada-app.flag';
import { ProfileService } from '../../shared/profile/profile.service';
import { UserService } from '../../services/user-service';
import { readSquareImage } from './avatar-image';
import { MatchService } from '../../services/match-service';
import { OverallTotal } from '../../models/match.models';
import { PlaygroupService } from '../../shared/playgroup/playgroup.service';

/** Lado do ícone gravado. 256px cobre o maior uso (perfil) com folga. */
export const AVATAR_SIZE = 256;

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgIcon,
    HlmIconImports,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    HlmSkeletonImports,
    BackButton,
    ChangePinSheet
  ],
  providers: [provideIcons({ lucideCamera, lucideKeyRound, lucideTrash2, lucideTrophy, lucideUser })],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private userService = inject(UserService);
  private notify = inject(NotificationService);
  /** Chave entradaApp: "e-mail" com hífen nos textos (docs/ux/entrada-app.md, Textos). */
  protected entrada = inject(EntradaAppFlag);
  protected profileService = inject(ProfileService);

  protected form: FormGroup;
  protected loading = signal(true);
  protected saving = signal(false);
  /** Ícone em edição — só vai para a API quando o formulário é salvo. */
  protected avatar = signal<string | null>(null);
  /** Folha de trocar PIN. */
  protected pinSheetOpen = signal(false);
  private router = inject(Router);
  private savedAvatar: string | null = null;
  private matchService = inject(MatchService);
  protected playgroups = inject(PlaygroupService);
  /** Total geral (RF-010): só existe com playgroups ligados. */
  protected total = signal<OverallTotal | null>(null);

  protected initial = computed(() => {
    const name = String(this.form.get('name')?.value ?? '').trim();
    return name ? name.charAt(0).toUpperCase() : '?';
  });

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
    });

    // O total só aparece com a chave ligada; com ela desligada o perfil fica como era.
    effect(() => {
      if (this.playgroups.enforced() !== true) return;
      untracked(() => this.matchService.getTotal().subscribe({
        next: total => this.total.set(total),
        error: () => this.total.set(null),
      }));
    });
  }

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const id = Number(localStorage.getItem('user-id'));
    if (!id) {
      this.loading.set(false);
      return;
    }

    this.userService.getUser(id).subscribe({
      next: profile => {
        this.form.patchValue({ name: profile.name, email: profile.email });
        this.avatar.set(profile.avatar);
        this.savedAvatar = profile.avatar;
        this.loading.set(false);
      },
      error: error => {
        this.notify.apiError(error, { fallback: 'Não foi possível carregar seu perfil.' });
        this.loading.set(false);
      },
    });
  }

  /** Nada mudou = nada para salvar; o botão fica desligado. */
  protected get dirty(): boolean {
    return this.form.dirty || this.avatar() !== this.savedAvatar;
  }

  protected async onPickImage(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    // Zera o input: escolher o mesmo arquivo duas vezes tem de disparar de novo.
    input.value = '';
    if (!file) return;

    try {
      this.avatar.set(await readSquareImage(file, AVATAR_SIZE));
    } catch {
      this.notify.warning('Não foi possível ler essa imagem.', {
        description: 'Use um arquivo PNG, JPEG ou WebP.',
      });
    }
  }

  /** "Esqueci o PIN atual": o mesmo fluxo do login, com o email da conta. */
  protected forgotPin(): void {
    this.pinSheetOpen.set(false);
    this.router.navigate(['/recuperar-pin'], { state: { email: String(this.form.get('email')?.value ?? '') } });
  }

  protected removeImage(): void {
    this.avatar.set(null);
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notify.warning(`Confira o nome e o ${this.entrada.ligada() ? 'e-mail' : 'email'} antes de salvar.`);
      return;
    }
    if (this.saving() || !this.dirty) return;

    this.saving.set(true);
    const { name, email } = this.form.getRawValue();

    this.profileService.save({ name, email, avatar: this.avatar() }).subscribe({
      next: profile => {
        this.savedAvatar = profile.avatar;
        this.form.markAsPristine();
        this.saving.set(false);
        this.notify.success('Perfil atualizado!');
      },
      error: error => {
        this.saving.set(false);
        this.notify.apiError(error, { fallback: 'Não foi possível salvar o perfil.' });
      },
    });
  }
}
