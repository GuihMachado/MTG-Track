import { PlaygroupMemberView, PlaygroupRole } from '../../../models/playgroup.models';

export type MemberAction = 'promote' | 'demote' | 'transfer' | 'remove';

/**
 * Ações do menu de um membro para quem está vendo (RF-006). A API é a
 * autoridade; aqui só se esconde o que não cabe:
 * - dono: promover/rebaixar, transferir a posse e remover qualquer um menos a si;
 * - admin: remover membro comum;
 * - membro: nada.
 */
export function memberActions(viewerRole: PlaygroupRole, viewerId: number, member: PlaygroupMemberView): MemberAction[] {
  if (member.id === viewerId || member.role === 'owner') return [];
  if (viewerRole === 'owner') {
    return [member.role === 'admin' ? 'demote' : 'promote', 'transfer', 'remove'];
  }
  if (viewerRole === 'admin' && member.role === 'member') return ['remove'];
  return [];
}

const ROLE_ORDER: Record<PlaygroupRole, number> = { owner: 0, admin: 1, member: 2 };

/** Dono, depois admins, depois membros; dentro de cada papel, quem entrou antes. */
export function sortMembers(members: PlaygroupMemberView[]): PlaygroupMemberView[] {
  return [...members].sort(
    (a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || a.joinedAt.localeCompare(b.joinedAt) || a.id - b.id,
  );
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** "Desde mar 2026" (ou "Você" na própria linha). */
export function sinceLabel(member: PlaygroupMemberView, viewerId: number): string {
  if (member.id === viewerId) return 'Você';
  const date = new Date(member.joinedAt);
  if (Number.isNaN(date.getTime())) return '';
  return `Desde ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** Quem pode receber a posse quando o dono quer sair: todos menos ele, admins primeiro. */
export function transferCandidates(members: PlaygroupMemberView[], ownerId: number): PlaygroupMemberView[] {
  return sortMembers(members).filter(m => m.id !== ownerId);
}

/** O botão de apagar só habilita com o nome exato (CA-008.2), aparando as pontas. */
export function deleteNameMatches(typed: string, name: string): boolean {
  return typed.trim() === name.trim();
}
