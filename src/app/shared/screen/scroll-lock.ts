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
  private savedGutter = '';
  /** Se foi esta trava que mexeu no <html> (fora do CDK) e precisa desfazer. */
  private styled = false;

  get locked(): boolean {
    return this.count > 0;
  }

  lock(): void {
    this.count++;
    if (this.count === 1) this.savedY = this.currentY();
    this.holdPage();
  }

  unlock(): void {
    if (this.count === 0) return;
    this.count--;
    const root = this.document.documentElement;
    if (this.count > 0) {
      // O diálogo do CDK de baixo pode ter fechado antes da folha de cima.
      this.holdPage();
      return;
    }
    if (this.styled) {
      root.style.overflow = this.savedOverflow;
      if (this.savedGutter) root.style.setProperty('scrollbar-gutter', this.savedGutter);
      else root.style.removeProperty('scrollbar-gutter');
      this.styled = false;
    }
    // Com um diálogo do CDK ainda aberto, quem devolve a posição é ele.
    if (!root.classList.contains(CDK_SCROLL_BLOCK)) this.document.defaultView?.scrollTo(0, this.savedY);
  }

  /**
   * Prende a página, a não ser que o diálogo do CDK já prenda: ele mantém a
   * barra no lugar (overflow-y: scroll), e um overflow hidden por cima a tiraria.
   */
  private holdPage(): void {
    const root = this.document.documentElement;
    if (this.styled || root.classList.contains(CDK_SCROLL_BLOCK)) return;
    // Barra clássica (desktop): reserva o lugar dela, senão a página anda para
    // o lado ao abrir a folha. Sem barra, nada a reservar: reservar faria a
    // página andar para o outro lado.
    const hasBar = (this.document.defaultView?.innerWidth ?? 0) > root.clientWidth;
    this.savedOverflow = root.style.overflow;
    this.savedGutter = root.style.getPropertyValue('scrollbar-gutter');
    root.style.overflow = 'hidden';
    if (hasBar) root.style.setProperty('scrollbar-gutter', 'stable');
    this.styled = true;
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
