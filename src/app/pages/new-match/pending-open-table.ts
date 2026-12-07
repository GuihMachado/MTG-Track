import { TableState } from '../../models/match.models';
import { SeatSnapshot, toTableState } from '../match/table-state';

/** As chaves que a mesa grava neste celular (as mesmas de match.ts). */
export const OPEN_TABLE_KEYS = {
  matchId: 'matchId',
  seats: 'match-seats',
  startingLife: 'match-starting-life',
} as const;

const DEFAULT_LIFE = 40;

/** A mesa aberta deste celular que o servidor ainda não tem. */
export interface PendingOpenTable {
  matchId: number;
  tableState: TableState;
}

/**
 * A mesa aberta deste celular precisa ir ao servidor antes de outra partida
 * nascer? Só quando os assentos guardados são da partida do `matchId` e
 * mudaram depois do último salvamento (`updatedAt > syncedAt`). Sem isto a
 * partida nova sobrescreve até 10 minutos de jogo não salvo.
 */
export function pendingOpenTable(storage: Pick<Storage, 'getItem'>): PendingOpenTable | null {
  const matchId = Number(storage.getItem(OPEN_TABLE_KEYS.matchId));
  if (!Number.isInteger(matchId) || matchId <= 0) return null;

  let stored: {
    matchId?: unknown;
    turn?: unknown;
    updatedAt?: unknown;
    syncedAt?: unknown;
    seats?: unknown;
  } | null;
  try {
    stored = JSON.parse(storage.getItem(OPEN_TABLE_KEYS.seats) ?? 'null');
  } catch {
    return null;
  }
  if (!stored || stored.matchId !== matchId || !Array.isArray(stored.seats) || stored.seats.length === 0) {
    return null;
  }

  // Sem comparar updatedAt (relógio do celular) com syncedAt (relógio do
  // servidor): com o celular atrasado, mudança recente parecia salva. O PUT é
  // idempotente e só roda ao começar outra partida, então vai sempre.

  const rawLife = Number(storage.getItem(OPEN_TABLE_KEYS.startingLife));
  const startingLife = Number.isFinite(rawLife) && rawLife > 0 ? rawLife : DEFAULT_LIFE;
  const rawTurn = Math.trunc(Number(stored.turn));
  const turn = Number.isFinite(rawTurn) && rawTurn >= 1 ? rawTurn : 1;

  return {
    matchId,
    tableState: toTableState(stored.seats as SeatSnapshot[], startingLife, turn),
  };
}

/**
 * O servidor recusou a mesa para sempre (partida encerrada ou que não existe
 * mais): não há o que salvar, e quem quer começar outra não fica preso.
 */
export function isClosedTableError(error: unknown): boolean {
  const status = (error as { status?: number } | null)?.status;
  const message = (error as { error?: { message?: unknown } } | null)?.error?.message;
  return status === 400
    && typeof message === 'string'
    && /encerrada|não encontrada/i.test(message);
}
