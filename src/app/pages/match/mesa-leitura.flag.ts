import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../../environments/environment';
import { MesaAssentoFlag } from './mesa-assento.flag';

/** Onde o aparelho guarda a escolha feita por `?leitura=`. */
export const MESA_LEITURA_KEY = 'mesa-leitura';

/**
 * Lê a chave do pacote Mesa (leitura e acessibilidade). Ordem:
 * `?leitura=nova|antiga` na URL (grava no aparelho), depois o que o aparelho
 * guardou, depois o padrão do environment. Pura para o spec não depender de
 * `window`.
 */
export function readMesaLeitura(
  search: string,
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  fallback: boolean,
): boolean {
  const param = new URLSearchParams(search).get('leitura');
  if (param === 'nova' || param === 'antiga') {
    storage.setItem(MESA_LEITURA_KEY, param);
    return param === 'nova';
  }
  const stored = storage.getItem(MESA_LEITURA_KEY);
  if (stored === 'nova') return true;
  if (stored === 'antiga') return false;
  return fallback;
}

/**
 * Chave do pacote Mesa (leitura e acessibilidade): desligada em produção e
 * ligada em desenvolvimento; `?leitura=nova` liga e `?leitura=antiga`
 * desliga, só neste aparelho. Vale só dentro da mesa centrada no assento:
 * com ela desligada, esta também fica. A virada troca o padrão no environment.
 */
@Injectable({ providedIn: 'root' })
export class MesaLeituraFlag {
  private escolha = signal(environment.mesaLeitura);
  private mesa = inject(MesaAssentoFlag);

  readonly ligada = computed(() => this.escolha() && this.mesa.ligada());

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    try {
      this.escolha.set(readMesaLeitura(location.search, localStorage, environment.mesaLeitura));
    } catch {
      // localStorage bloqueado: fica o padrão do build.
    }
  }
}
