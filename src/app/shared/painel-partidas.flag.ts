import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../environments/environment';

/** Onde o aparelho guarda a escolha feita por `?painel=`. */
export const PAINEL_PARTIDAS_KEY = 'painel-partidas';

/**
 * Lê a chave do pacote Painel, Partidas e Coleção. Ordem: `?painel=nova|antiga`
 * na URL (grava no aparelho), depois o que o aparelho guardou, depois o padrão
 * do environment. Pura para o spec não depender de `window`.
 */
export function readPainelPartidas(
  search: string,
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  fallback: boolean,
): boolean {
  const param = new URLSearchParams(search).get('painel');
  if (param === 'nova' || param === 'antiga') {
    storage.setItem(PAINEL_PARTIDAS_KEY, param);
    return param === 'nova';
  }
  const stored = storage.getItem(PAINEL_PARTIDAS_KEY);
  if (stored === 'nova') return true;
  if (stored === 'antiga') return false;
  return fallback;
}

/**
 * Chave do pacote Painel, Partidas e Coleção: desligada em produção e ligada
 * em desenvolvimento; `?painel=nova` liga e `?painel=antiga` desliga, só neste
 * aparelho. A virada (H.4) troca o padrão no environment.
 */
@Injectable({ providedIn: 'root' })
export class PainelPartidasFlag {
  readonly ligada = signal(environment.painelPartidas);

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    try {
      this.ligada.set(readPainelPartidas(location.search, localStorage, environment.painelPartidas));
    } catch {
      // localStorage bloqueado: fica o padrão do build.
    }
  }
}
