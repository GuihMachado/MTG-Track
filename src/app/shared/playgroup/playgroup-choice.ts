import { PlaygroupSummary } from '../../models/playgroup.models';
import { firstGrapheme } from '../initials';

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
  return firstGrapheme(trimmed);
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

/** Convite guardado durante o login/cadastro (chave `pending-invite`). */
export interface PendingInvite {
  token: string;
  /** true quando a pessoa escolheu "Criar conta": o fim do cadastro já aceita. */
  accepted: boolean;
}

/** Lê o convite pendente guardado; qualquer coisa malformada vale como nenhum. */
export function parsePendingInvite(raw: string | null): PendingInvite | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    if (typeof value?.token !== 'string' || !/^[A-Za-z0-9_-]{8,64}$/.test(value.token)) return null;
    return { token: value.token, accepted: value.accepted === true };
  } catch {
    return null;
  }
}

/**
 * O que fazer depois de aceitar um convite:
 * - com partida aberta neste aparelho, entra mas não troca o ativo (EC-002);
 * - já membro, só ativa e avisa (EC-001);
 * - senão, entra e ativa.
 */
export function joinOutcome(alreadyMember: boolean, matchInProgress: boolean): 'kept-match' | 'already' | 'joined' {
  if (matchInProgress) return 'kept-match';
  return alreadyMember ? 'already' : 'joined';
}
