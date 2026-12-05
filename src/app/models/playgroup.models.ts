/** Papel da conta num playgroup (tabela de permissões da concepção). */
export type PlaygroupRole = 'owner' | 'admin' | 'member';

/** Um playgroup da lista "Seus playgroups". */
export interface PlaygroupSummary {
  id: string;
  name: string;
  role: PlaygroupRole;
  memberCount: number;
  joinedAt: string;
}

/**
 * GET /playgroups. `enforced: false` = chave desligada na API: o front se
 * comporta como antes da feature (sem seletor, sem cabeçalho, sem vazio).
 */
export interface PlaygroupList {
  enforced: boolean;
  playgroups: PlaygroupSummary[];
}

export interface PlaygroupMemberView {
  id: number;
  name: string;
  avatar: string | null;
  role: PlaygroupRole;
  /** ISO; vira "Desde mar 2026" na gestão. */
  joinedAt: string;
}

export interface PlaygroupDetail {
  id: string;
  name: string;
  role: PlaygroupRole;
  inviteToken: string;
  members: PlaygroupMemberView[];
}

export interface CreatedPlaygroup extends PlaygroupSummary {
  inviteToken: string;
}

export interface InviteAccepted {
  playgroup: { id: string; name: string; role: PlaygroupRole };
  alreadyMember: boolean;
}
