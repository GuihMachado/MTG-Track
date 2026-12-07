import { MatchDto } from '../../models/match.models';
import { DeckOption } from '../../models/collection.models';
import { PlayerOption } from '../../models/user.models';

const DEFAULT_LIFE = 40;
const NAME_MAX = 14;

/** Por que um assento da última mesa não volta pronto. */
export type LastSeatGap =
  | { kind: 'saiu'; name: string }
  | { kind: 'deck'; deckName: string };

/** Um assento da última mesa, como a montagem o recebe. */
export interface LastSeat {
  userId: number | null;
  deckId: string | null;
  gap?: LastSeatGap;
}

/** Uma linha do cartão: "Atraxa · Bruno"; quem saiu vem riscado. */
export interface LastTableLine {
  commander: string;
  player: string;
  /** Nome inteiro, para o leitor de tela. */
  fullCommander: string;
  fullPlayer: string;
  left: boolean;
}

export interface LastTable {
  matchId: number;
  seats: LastSeat[];
  startingLife: number;
  lines: LastTableLine[];
}

function cut(text: string): string {
  const clean = text.trim();
  return clean.length > NAME_MAX ? `${clean.slice(0, NAME_MAX - 1).trimEnd()}…` : clean;
}

function head(name: string): string {
  return (name.split(',')[0] ?? '').trim() || name.trim();
}

/**
 * A última mesa da pessoa, pronta para repor: jogadores, decks e ordem dos
 * lugares (a do `tableState` e, sem ele, a dos ids, que é a de criação), e a
 * vida inicial (a do `tableState` ou 40). Quem saiu do playgroup volta como
 * assento vazio marcado; deck que não existe mais volta com o jogador e a
 * marca. 4Fun e primeiro turno não se repetem.
 */
export function lastTable(
  match: MatchDto | null | undefined,
  members: readonly PlayerOption[],
  decks: readonly DeckOption[],
): LastTable | null {
  if (!match || match.playersConnection.length === 0) return null;

  const players = [...match.playersConnection].sort((a, b) => a.id - b.id);
  const order = match.tableState?.seats?.map(seat => seat.userId);
  if (order?.length) {
    const rank = new Map(order.map((userId, index) => [userId, index] as const));
    players.sort((a, b) => (rank.get(a.user.id) ?? 99) - (rank.get(b.user.id) ?? 99));
  }

  const memberIds = new Set(members.map(member => member.id));
  const deckIds = new Set(decks.map(deck => deck.id));

  const seats: LastSeat[] = [];
  const lines: LastTableLine[] = [];
  for (const player of players) {
    const commander = player.commander || player.deck?.name || '';
    const left = !memberIds.has(player.user.id);
    lines.push({
      commander: cut(head(commander)),
      player: cut(player.user.name),
      fullCommander: head(commander),
      fullPlayer: player.user.name,
      left,
    });

    if (left) {
      seats.push({ userId: null, deckId: null, gap: { kind: 'saiu', name: player.user.name } });
      continue;
    }
    const deckId = player.deck?.id ?? null;
    if (deckId && deckIds.has(deckId)) {
      seats.push({ userId: player.user.id, deckId });
    } else {
      const deckName = player.deck?.name ? head(player.deck.name) : head(commander) || 'escolhido';
      seats.push({ userId: player.user.id, deckId: null, gap: { kind: 'deck', deckName } });
    }
  }

  const life = Number(match.tableState?.startingLife);
  return {
    matchId: match.id,
    seats,
    startingLife: Number.isFinite(life) && life > 0 ? life : DEFAULT_LIFE,
    lines,
  };
}

/** Nome acessível do cartão: "Repetir a última mesa: Atraxa de Bruno, … e The Ur-Dragon de Guilherme, com 40 de vida". */
export function lastTableLabel(table: LastTable): string {
  const parts = table.lines.map(line =>
    line.left ? `${line.fullPlayer} não está mais no playgroup` : `${line.fullCommander} de ${line.fullPlayer}`,
  );
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} e ${parts[parts.length - 1]}` : parts[0] ?? '';
  return `Repetir a última mesa: ${list}, com ${table.startingLife} de vida`;
}

/** O que a linha do assento diz quando a última mesa não voltou pronta. */
export function gapText(gap: LastSeatGap, playgroupName: string): string {
  return gap.kind === 'saiu'
    ? `${gap.name} não está mais no ${playgroupName}`
    : `O deck ${gap.deckName} não existe mais. Escolha outro.`;
}

/** O anúncio do leitor de tela para o mesmo caso: "Assento 2: Bruno não está mais no Magicria. Escolha outro jogador." */
export function gapAnnouncement(gap: LastSeatGap, seatNumber: number, playgroupName: string): string {
  return gap.kind === 'saiu'
    ? `Assento ${seatNumber}: ${gap.name} não está mais no ${playgroupName}. Escolha outro jogador.`
    : `Assento ${seatNumber}: o deck ${gap.deckName} não existe mais. Escolha outro.`;
}
