import { Component, input } from '@angular/core';

/**
 * O erro que a API devolveu, escrito acima do botão principal das telas de
 * entrada (Entrar, Criar conta, Recuperar PIN, Criar PIN) no lugar do aviso
 * que sumia sozinho. Fica até a pessoa mexer num campo ou enviar de novo —
 * quem limpa é a tela. role="alert", como os erros de campo da entrada.
 */
@Component({
  selector: 'app-form-error',
  template: `
    <div class="form-error" role="alert">
      <p class="text-[13.5px] leading-[1.4] font-semibold text-danger">{{ title() }}</p>
      @if (help(); as text) {
        <p class="mt-1 text-[12.5px] leading-[1.45] text-foreground-muted">{{ text }}</p>
      }
    </div>
  `,
  styles: `
    .form-error {
      border-left: 2px solid var(--danger);
      padding-left: 12px;
      margin-inline: 2px;
    }
  `,
})
export class FormError {
  readonly title = input.required<string>();
  readonly help = input<string | null | undefined>(null);
}
