import { afterNextRender, DestroyRef, inject, Injectable } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { EntradaAppFlag } from '../entrada-app.flag';

/**
 * Trava a rolagem da página enquanto uma folha está aberta, para o dedo que
 * passa na folha não arrastar a lista de trás. Um contador cuida das folhas
 * empilhadas: só a última a fechar destrava. A posição é guardada ao travar e
 * devolvida ao destravar.
 */
/** Classe que o bloqueio de rolagem do CDK põe no <html> enquanto um diálogo está aberto. */
const CDK_SCROLL_BLOCK = 'cdk-global-scrollblock';

@Injectable({ providedIn: 'root' })
export class ScrollLock {
  private document = inject(DOCUMENT);
  private count = 0;
  private savedY = 0;
  private savedOverflow = '';

  get locked(): boolean {
    return this.count > 0;
  }

  lock(): void {
    this.count++;
    if (this.count > 1) return;
    const root = this.document.documentElement;
    this.savedY = this.currentY();
    this.savedOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
  }

  unlock(): void {
    if (this.count === 0) return;
    this.count--;
    if (this.count > 0) return;
    const root = this.document.documentElement;
    root.style.overflow = this.savedOverflow;
    // Com um diálogo do CDK ainda aberto, quem devolve a posição é ele.
    if (!root.classList.contains(CDK_SCROLL_BLOCK)) this.document.defaultView?.scrollTo(0, this.savedY);
  }

  /**
   * As folhas que abrem como diálogo já vêm com o bloqueio do CDK: ele fixa o
   * <html> com `top` negativo e o `scrollY` passa a ler 0. A posição real é
   * esse `top`.
   */
  private currentY(): number {
    const root = this.document.documentElement;
    if (root.classList.contains(CDK_SCROLL_BLOCK)) return -parseFloat(root.style.top || '0') || 0;
    return this.document.defaultView?.scrollY ?? 0;
  }
}

/**
 * Para chamar no construtor de uma folha: trava ao aparecer, destrava ao
 * sumir. Só com a chave `entradaApp` ligada. `when` deixa uma folha que às
 * vezes não é folha (os filtros encaixados ao lado, no desktop) de fora.
 */
export function lockScrollWhileOpen(when: () => boolean = () => true): ScrollLock {
  const scrollLock = inject(ScrollLock);
  const flag = inject(EntradaAppFlag);
  let held = false;
  afterNextRender(() => {
    if (!flag.ligada() || !when()) return;
    scrollLock.lock();
    held = true;
  });
  inject(DestroyRef).onDestroy(() => {
    if (held) scrollLock.unlock();
  });
  return scrollLock;
}
