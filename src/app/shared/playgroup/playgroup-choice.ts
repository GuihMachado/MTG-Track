import { PlaygroupSummary } from '../../models/playgroup.models';

/**
 * Qual playgroup fica ativo depois de carregar a lista: o guardado no
 * aparelho, se ele ainda está na lista; senão o primeiro (o mais antigo da
 * conta, como a API usa quando não há cabeçalho); senão nenhum.
 */
export function chooseActive(storedId: string | null, list: readonly PlaygroupSummary[]): string | null {
  if (storedId && list.some(p => p.id === storedId)) return storedId;
  return list[0]?.id ?? null;
}

/**
 * Trocar de playgroup com partida aberta neste aparelho é recusado (EC-003):
 * a partida pertence ao playgroup em que foi aberta.
 */
export function canSwitch(currentId: string | null, targetId: string, matchInProgress: boolean): boolean {
  if (targetId === currentId) return true;
  return !matchInProgress;
}

/** Inicial para a marca do playgroup (primeira letra visível do nome). */
export function playgroupMark(name: string | null | undefined): string {
  const trimmed = (name ?? '').trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
}

/**
 * Token de convite a partir do que a pessoa colou: o link inteiro
 * (https://…/convite/TOKEN, com ou sem barra/query no fim) ou só o código.
 */
export function inviteTokenFrom(pasted: string): string | null {
  const text = pasted.trim();
  if (!text) return null;
  const fromLink = /\/convite\/([A-Za-z0-9_-]{8,64})(?=$|[/?#])/.exec(text);
  if (fromLink) return fromLink[1];
  return /^[A-Za-z0-9_-]{8,64}$/.test(text) ? text : null;
}
