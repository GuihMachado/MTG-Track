import type { ActivatedRouteSnapshot } from '@angular/router';

/**
 * Eventos da medição anônima de uso. Cada um alimenta uma métrica de
 * docs/ux/metrics-mtg-track.md; a API (MTG, ux-event-service) só aceita esta
 * mesma lista. Nenhuma prop carrega nome, e-mail, id de usuário, de partida ou
 * de playgroup: assento é a posição na mesa, não quem está nele.
 */
export interface UxEventProps {
  tela_vista: { instalado: boolean; largura: WidthBucket };
  vida_ajustada: { assento: number; delta: number; jogadores: number };
  jogador_eliminado: { assento: number; jogadores: number };
  jogador_revivido: { assento: number; jogadores: number };
  montagem_iniciada: Record<string, never>;
  partida_iniciada: { jogadores: number; quatro_fun: boolean };
  partida_encerrada: { jogadores: number; minutos: number; resultado?: 'vencedor' | 'sem_vencedor' };
  mesa_restaurada: { origem: 'local' | 'servidor' | 'pergunta' | 'nova' | 'falhou' | 'celular' };
  mesa_salva: { resultado: 'ok' | 'erro'; origem: 'auto' | 'botao' };
  cadastro_concluido: Record<string, never>;
  pin_criado: Record<string, never>;
  pin_temporario_pedido: Record<string, never>;
  playgroup_criado: Record<string, never>;
  convite_compartilhado: { meio: 'compartilhar' | 'copiar' };
  busca_carta: { resultados: number; origem: 'cartas' };
  erro_mostrado: { status: number };
  web_vital: { metrica: 'LCP' | 'INP' | 'CLS'; valor: number; nota: string; conexao: string };
}

export type UxEventName = keyof UxEventProps;

export type WidthBucket = 'celular' | 'tablet' | 'desktop';

export interface QueuedUxEvent {
  name: UxEventName;
  route: string | null;
  at: number;
  props: Record<string, string | number | boolean>;
}

/** As faixas do próprio layout: o menu lateral entra em 1024px. */
export function widthBucket(width: number): WidthBucket {
  if (width >= 1024) return 'desktop';
  if (width >= 640) return 'tablet';
  return 'celular';
}

/**
 * O padrão da rota ativa (`/matchs/:id`, `/convite/:token`), montado pela
 * configuração do router e não pela URL: id de partida e token de convite
 * nunca saem do aparelho.
 */
export function routePattern(root: ActivatedRouteSnapshot): string {
  const parts: string[] = [];
  let node: ActivatedRouteSnapshot | null = root;
  while (node) {
    const path = node.routeConfig?.path;
    if (path) parts.push(path);
    node = node.firstChild;
  }
  return '/' + parts.join('/');
}

/** Lote como a API espera; `session` é o id aleatório da aba. */
export function buildBatch(session: string, events: QueuedUxEvent[]): string {
  return JSON.stringify({ session, events });
}

/** Id aleatório da aba, sem nada do aparelho. */
export function randomSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

/** Quem pediu ao navegador para não ser rastreado não é medido. */
export function trackingRefused(nav: Partial<Navigator> & { globalPrivacyControl?: boolean }): boolean {
  return nav.globalPrivacyControl === true || nav.doNotTrack === '1';
}
