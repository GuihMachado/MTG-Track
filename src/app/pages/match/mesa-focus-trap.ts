import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';
import { FocusTrap, FocusTrapFactory } from '@angular/cdk/a11y';

/** O centro da mesa: para onde o foco volta quando a rosca ou um painel fecha. */
export function focusTableHub(doc: Document = document): void {
  doc.querySelector<HTMLElement>('app-table-hub .hub')?.focus();
}

/**
 * Armadilha de foco da mesa (pacote Mesa: leitura e acessibilidade).
 * Ligada, prende o Tab no elemento, põe o foco no item cdkFocusInitial (ou no primeiro) ao nascer e,
 * ao sumir, devolve o foco ao centro da mesa, a não ser que outro painel já
 * tenha levado o foco (a rosca que abre Gestos, por exemplo).
 */
@Directive({ selector: '[appMesaTrap]', standalone: true })
export class MesaFocusTrap implements OnDestroy {
  /** A chave do pacote: desligada, a diretiva não faz nada. */
  readonly enabled = input(false, { alias: 'appMesaTrap' });

  private host = inject<ElementRef<Element>>(ElementRef);
  private factory = inject(FocusTrapFactory);
  private trap?: FocusTrap;

  constructor() {
    afterNextRender(() => {
      if (!this.enabled()) return;
      this.trap = this.factory.create(this.host.nativeElement as HTMLElement);
      // O item marcado com cdkFocusInitial (a ação que não destrói), senão o primeiro.
      this.trap.focusInitialElement();
    });
  }

  ngOnDestroy(): void {
    if (!this.trap) return;
    this.trap.destroy();
    const doc = this.host.nativeElement.ownerDocument;
    // O nó ainda está na página aqui; o foco cai no body só depois que ele sai.
    setTimeout(() => {
      const active = doc.activeElement;
      if (!active || active === doc.body || !active.isConnected) focusTableHub(doc);
    });
  }
}
