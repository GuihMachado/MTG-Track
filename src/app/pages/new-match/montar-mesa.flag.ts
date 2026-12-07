import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../../environments/environment';

/** Onde o aparelho guarda a escolha feita por `?montar=`. */
export const MONTAR_MESA_KEY = 'montar-mesa';

/**
 * Lê a chave da montagem nova. Ordem: `?montar=nova|antiga` na URL (grava no
 * aparelho), depois o que o aparelho guardou, depois o padrão do environment.
 * Pura para o spec não depender de `window`.
 */
export function readMontarMesa(
  search: string,
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  fallback: boolean,
): boolean {
  const param = new URLSearchParams(search).get('montar');
  if (param === 'nova' || param === 'antiga') {
    storage.setItem(MONTAR_MESA_KEY, param);
    return param === 'nova';
  }
  const stored = storage.getItem(MONTAR_MESA_KEY);
  if (stored === 'nova') return true;
  if (stored === 'antiga') return false;
  return fallback;
}

/**
 * Chave do painel e da Nova partida novos (Onda 4): desligada em produção e
 * ligada em desenvolvimento; `?montar=nova` liga e `?montar=antiga` desliga,
 * só neste aparelho. A virada troca o padrão no environment.
 */
@Injectable({ providedIn: 'root' })
export class MontarMesaFlag {
  readonly ligada = signal(environment.montarMesa);

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    try {
      this.ligada.set(readMontarMesa(location.search, localStorage, environment.montarMesa));
    } catch {
      // localStorage bloqueado: fica o padrão do build.
    }
  }
}
