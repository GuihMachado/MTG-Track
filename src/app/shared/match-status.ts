import { MatchDto } from '../models/match.models';

/** Marca da partida fechada sem vencedor no histórico (copy-mesa-assento.md). */
export const NO_WINNER_MARK = 'Sem vencedor · fora do ranking';

type MatchLike = Pick<MatchDto, 'winner'> & { closedAt?: string | null };

/**
 * Partida em andamento: sem `closedAt` e sem vencedor. O vencedor entra na
 * conta porque a API de antes da virada (H.4) ainda não manda `closedAt`.
 */
export function isOpen(match: MatchLike): boolean {
  return !match.closedAt && !match.winner;
}

/** Encerrada sem vencedor: descartada — a API a tira das listas; fora do ranking e das estatísticas. */
export function isClosedWithoutWinner(match: MatchLike): boolean {
  return !!match.closedAt && !match.winner;
}

/**
 * Placar de um commander do jogador: só partidas com vencedor contam. Aberta
 * ou fechada sem vencedor não é vitória nem derrota.
 */
export function commanderRecord(
  matches: readonly MatchDto[],
  userId: number,
  commander: string,
): { wins: number; losses: number; rate: number } {
  let wins = 0;
  let losses = 0;
  for (const match of matches) {
    if (!match.winner) continue;
    const mine = match.playersConnection.find(p => p.user.id === userId);
    if (mine?.commander !== commander) continue;
    if (match.winner.id === userId) wins++;
    else losses++;
  }
  const total = wins + losses;
  return { wins, losses, rate: total > 0 ? Math.round((wins / total) * 100) : 0 };
}

/**
 * Vitórias seguidas, da mais recente para trás (a lista vem nessa ordem).
 * Partida sem vencedor, aberta ou fechada, não soma nem interrompe.
 */
export function winStreak(matches: readonly MatchDto[], userId: number): number {
  let count = 0;
  for (const match of matches) {
    if (!match.winner) continue;
    if (match.winner.id !== userId) break;
    count++;
  }
  return count;
}
