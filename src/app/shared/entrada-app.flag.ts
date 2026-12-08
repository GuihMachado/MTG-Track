import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../environments/environment';

/** Onde o aparelho guarda a escolha feita por `?entrada=`. */
export const ENTRADA_APP_KEY = 'entrada-app';

/**
 * Lê a chave do pacote Entrada e app inteiro. Ordem: `?entrada=nova|antiga` na
 * URL (grava no aparelho), depois o que o aparelho guardou, depois o padrão do
 * environment. Pura para o spec não depender de `window`.
 */
export function readEntradaApp(
  search: string,
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  fallback: boolean,
): boolean {
  const param = new URLSearchParams(search).get('entrada');
  if (param === 'nova' || param === 'antiga') {
    storage.setItem(ENTRADA_APP_KEY, param);
    return param === 'nova';
  }
  const stored = storage.getItem(ENTRADA_APP_KEY);
  if (stored === 'nova') return true;
  if (stored === 'antiga') return false;
  return fallback;
}

/**
 * Chave das mudanças visíveis do pacote Entrada e app inteiro (erro na tela,
 * textos, toque nos botões, folhas): desligada em produção e ligada em
 * desenvolvimento; `?entrada=nova` liga e `?entrada=antiga` desliga, só neste
 * aparelho. A virada troca o padrão no environment.
 */
@Injectable({ providedIn: 'root' })
export class EntradaAppFlag {
  readonly ligada = signal(environment.entradaApp);

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    try {
      this.ligada.set(readEntradaApp(location.search, localStorage, environment.entradaApp));
    } catch {
      // localStorage bloqueado: fica o padrão do build.
    }
  }
}
