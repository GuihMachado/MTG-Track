import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../../environments/environment';

/** Onde o aparelho guarda a escolha feita por `?mesa=`. */
export const MESA_ASSENTO_KEY = 'mesa-assento';

/**
 * Lê a chave da mesa centrada no assento. Ordem: `?mesa=nova|antiga` na URL
 * (grava no aparelho), depois o que o aparelho guardou, depois o padrão do
 * environment. Pura para o spec não depender de `window`.
 */
export function readMesaAssento(
  search: string,
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  fallback: boolean,
): boolean {
  const param = new URLSearchParams(search).get('mesa');
  if (param === 'nova' || param === 'antiga') {
    storage.setItem(MESA_ASSENTO_KEY, param);
    return param === 'nova';
  }
  const stored = storage.getItem(MESA_ASSENTO_KEY);
  if (stored === 'nova') return true;
  if (stored === 'antiga') return false;
  return fallback;
}

/**
 * Chave da mesa nova: desligada em produção e ligada em desenvolvimento;
 * `?mesa=nova` liga e `?mesa=antiga` desliga, só neste aparelho. A virada
 * troca o padrão no environment.
 */
@Injectable({ providedIn: 'root' })
export class MesaAssentoFlag {
  readonly ligada = signal(environment.mesaAssento);

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    try {
      this.ligada.set(readMesaAssento(location.search, localStorage, environment.mesaAssento));
    } catch {
      // localStorage bloqueado: fica o padrão do build.
    }
  }
}
