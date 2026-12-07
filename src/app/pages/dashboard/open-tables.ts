import { isClosedTableError } from '../new-match/pending-open-table';
import { MatchDto } from '../../models/match.models';
import { isOpen } from '../../shared/match-status';

/** Chaves da mesa deste celular (as mesmas de match.ts). */
const MATCH_ID_KEY = 'matchId';
const MATCH_START_KEY = 'match-start';
const SEATS_KEY = 'match-seats';
const SNAPSHOT_KEY = 'match-snapshot';

/** Até 6 comandantes no cartão; o nome acessível lista todos. */
const MAX_COMMANDERS = 6;
const SHORT_NAME_MAX = 14;

/** Um assento do cartão: o comandante e quem joga com ele. */
export interface OpenTableSeat {
  userId: number;
  name: string;
  commander: string;
}

/** O cartão "Mesa aberta" do painel. */
export interface OpenTableCard {
  matchId: number;
  /** Início da partida, em ms. */
  startedAt: number;
  /** Na ordem dos lugares da mesa. */
  seats: OpenTableSeat[];
  /** `local`: montado com o que este celular guarda, antes do servidor responder. */
  source: 'local' | 'server';
}

/** O que o painel mostra depois de conferir com o servidor. */
export interface OpenTablesView {
  card: OpenTableCard | null;
  /** Outras mesas abertas além da do cartão. */
  others: number;
  /**
   * A mesa deste celular não está entre as abertas da lista (que só traz as
   * partidas em que a pessoa joga, no playgroup ativo). Não quer dizer que
   * fechou: o painel pergunta pela partida antes de apagar qualquer coisa.
   */
  unlistedLocal: OpenTableCard | null;
}

/** Nome de chamada do comandante, inteiro: o texto antes da primeira vírgula. */
function fullHead(name: string): string {
  return (name.split(',')[0] ?? '').trim() || name.trim();
}

/** "Atraxa, Praetors' Voice" vira "Atraxa"; mais de 14 caracteres corta com reticências. */
export function shortCommander(name: string): string {
  const head = fullHead(name);
  return head.length > SHORT_NAME_MAX ? `${head.slice(0, SHORT_NAME_MAX - 1).trimEnd()}…` : head;
}

/** Os comandantes curtos do cartão, até 6, separados por " · ". */
export function commanderLine(seats: readonly OpenTableSeat[]): string {
  return seats.slice(0, MAX_COMMANDERS).map(seat => shortCommander(seat.commander)).filter(Boolean).join(' · ');
}

/** "1 jogador", "4 jogadores". */
export function playersLabel(count: number): string {
  return `${count} ${count === 1 ? 'jogador' : 'jogadores'}`;
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/**
 * Tempo da mesa aberta no formato do Content Model: "há N min" até 59;
 * "há N h M min" (ou "há N h") até 24 h; depois "desde ontem" ou "desde 3 dez".
 */
export function openTableAge(startedAt: number, now: number): string {
  // Arredonda como a linha "Em andamento · N min" da lista: os dois números batem.
  const minutes = Math.max(0, Math.round((now - startedAt) / 60000));
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    const rest = minutes % 60;
    return rest ? `há ${hours} h ${rest} min` : `há ${hours} h`;
  }
  const start = new Date(startedAt);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (start.toDateString() === yesterday.toDateString()) return 'desde ontem';
  return `desde ${start.getDate()} ${MONTHS[start.getMonth()]}`;
}

/** "4 jogadores · há 35 min". */
export function supportLine(card: OpenTableCard, now: number): string {
  return `${playersLabel(card.seats.length)} · ${openTableAge(card.startedAt, now)}`;
}

/** Nome acessível do botão: "Voltar à mesa de 4 jogadores: Atraxa, Krenko, Edgar Markov e The Ur-Dragon". */
export function resumeLabel(card: OpenTableCard): string {
  // Nome antes da vírgula, sem o corte de 14: "Atraxa", "Edgar Markov" (o exemplo do copy deck).
  const names = card.seats.map(seat => fullHead(seat.commander)).filter(Boolean);
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}` : names[0] ?? '';
  const base = `Voltar à mesa de ${playersLabel(card.seats.length)}`;
  return list ? `${base}: ${list}` : base;
}

/** "Mais 1 mesa aberta", "Mais 2 mesas abertas". */
export function moreLabel(others: number): string {
  return others === 1 ? 'Mais 1 mesa aberta' : `Mais ${others} mesas abertas`;
}

export function moreAriaLabel(others: number): string {
  return others === 1 ? 'Ver a outra mesa aberta em Partidas' : `Ver as outras ${others} mesas abertas em Partidas`;
}

/** Assentos de uma partida na ordem dos lugares: a do `tableState` e, sem ele, a dos ids. */
function seatsOf(match: MatchDto, order?: readonly number[]): OpenTableSeat[] {
  const players = [...match.playersConnection].sort((a, b) => a.id - b.id);
  const seatOrder = order ?? match.tableState?.seats?.map(seat => seat.userId);
  if (seatOrder?.length) {
    const rank = new Map(seatOrder.map((userId, index) => [userId, index] as const));
    players.sort((a, b) => (rank.get(a.user.id) ?? 99) - (rank.get(b.user.id) ?? 99));
  }
  return players.map(player => ({ userId: player.user.id, name: player.user.name, commander: player.commander ?? '' }));
}

function startOf(match: MatchDto): number {
  const start = new Date(match.matchDate).getTime();
  return Number.isNaN(start) ? Date.now() : start;
}

/** O cartão a partir da partida que o servidor devolveu. */
export function serverCard(match: MatchDto): OpenTableCard {
  return { matchId: match.id, startedAt: startOf(match), seats: seatsOf(match), source: 'server' };
}

/**
 * O cartão na hora, com o que este celular guarda: a partida do `matchId`
 * como a mesa a abriu (`match-snapshot`) e os lugares (`match-seats`). São as
 * mesmas duas peças com que a mesa abre sem rede; faltando uma, não há cartão.
 */
export function localOpenTable(storage: Pick<Storage, 'getItem'>): OpenTableCard | null {
  const matchId = Number(storage.getItem(MATCH_ID_KEY));
  if (!Number.isInteger(matchId) || matchId <= 0) return null;

  let snapshot: MatchDto | null = null;
  let stored: { matchId?: unknown; seats?: { userId: number }[] } | null = null;
  try {
    snapshot = JSON.parse(storage.getItem(SNAPSHOT_KEY) ?? 'null');
    stored = JSON.parse(storage.getItem(SEATS_KEY) ?? 'null');
  } catch {
    return null;
  }
  if (!snapshot || snapshot.id !== matchId || !Array.isArray(snapshot.playersConnection)) return null;
  if (!isOpen(snapshot)) return null;
  // Sem os assentos guardados a mesa não abre sem rede (openFromPhone em match.ts): não é mesa deste celular.
  if (stored?.matchId !== matchId || !Array.isArray(stored.seats) || stored.seats.length === 0) return null;

  const order = stored.seats.map(seat => seat.userId);
  const storedStart = Number(storage.getItem(MATCH_START_KEY));
  return {
    matchId,
    startedAt: storedStart > 0 ? storedStart : startOf(snapshot),
    seats: seatsOf(snapshot, order),
    source: 'local',
  };
}

/**
 * O cartão do painel. Antes da lista (ou sem rede), vale a mesa deste
 * celular. Com a lista, vale a mesa aberta mais recente; a mesa do celular que
 * não está na lista continua sendo o cartão (e volta em `unlistedLocal`, para o
 * painel conferir no servidor). A partida com encerramento na fila nunca ganha
 * cartão.
 */
export function openTables(
  matches: readonly MatchDto[] | null,
  pendingId: number | null,
  local: OpenTableCard | null,
): OpenTablesView {
  const mine = local && local.matchId !== pendingId ? local : null;

  if (!matches) return { card: mine, others: 0, unlistedLocal: null };

  const open = matches
    .filter(match => isOpen(match) && match.id !== pendingId)
    .sort((a, b) => b.id - a.id);

  // Fora da lista: pode ser mesa em que a pessoa não senta, ou de outro
  // playgroup. Segue no cartão até o servidor dizer que fechou.
  if (mine && !open.some(match => match.id === mine.matchId)) {
    return { card: mine, others: open.length, unlistedLocal: mine };
  }
  const newest = open[0];
  if (!newest) return { card: null, others: 0, unlistedLocal: null };

  // Mesma partida da mesa do celular: a ordem dos lugares é a que este celular conhece.
  const fromServer = serverCard(newest);
  const card = mine && mine.matchId === newest.id && mine.seats.length === fromServer.seats.length
    ? { ...fromServer, seats: mine.seats }
    : fromServer;
  return { card, others: open.length - 1, unlistedLocal: null };
}

/**
 * O que fazer com a mesa do celular que ficou fora da lista, pela resposta de
 * `GET /match/:id`: aberta → manter; fechada → apagar e avisar; 404 (não
 * existe mais ou a pessoa não a vê) ou 400 de partida encerrada → apagar
 * calado; sem rede, 401 ou 5xx → manter (nada prova que fechou).
 */
export type UnlistedOutcome = 'manter' | 'apagar' | 'apagar-e-avisar';

export function unlistedOutcome(result: { match: MatchDto } | { error: unknown }): UnlistedOutcome {
  if ('match' in result) return isOpen(result.match) ? 'manter' : 'apagar-e-avisar';
  const status = (result.error as { status?: number } | null)?.status;
  if (status === 404 || isClosedTableError(result.error)) return 'apagar';
  return 'manter';
}

/** Apaga a mesa deste celular, como a mesa faz ao saber que a partida fechou. */
export function clearLocalTable(storage: Pick<Storage, 'removeItem'>): void {
  for (const key of [MATCH_ID_KEY, MATCH_START_KEY, SEATS_KEY, 'match-starting-life', 'players', SNAPSHOT_KEY]) {
    storage.removeItem(key);
  }
}
