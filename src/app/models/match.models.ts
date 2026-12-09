export interface CreateMatchPayload {
  /** Cada assento é jogador + deck. O deck pode ser de outra conta (emprestado):
   *  commander e cores saem dele no servidor. */
  players: {
    userId: number;
    deckId: string;
  }[];
  /** Partida casual: conta no histórico, fica fora do ranking. */
  isFun?: boolean;
}

export interface StartMatchResponse {
  matchId: number;
}

export interface FinishMatchPayload {
  /** Ausente (mesa nova): fecha a partida sem vencedor, fora do ranking. */
  winnerId?: number | null;
  matchTimeInMinutes: number;
  /** A mesa no encerramento: é a vida final que o detalhe da partida mostra. */
  table?: TableState;
}

/** Um assento como a mesa salva no servidor. */
export interface TableSeat {
  userId: number;
  seatColor: string;
  life: number;
  poison: number;
  counters: Record<string, number>;
  /** Dano de comandante recebido, por jogador de origem. Ausente em mesa antiga. */
  commanderDamage?: Record<string, number>;
}

/** Assentos em ordem de mesa: a posição no array é o lugar. */
export interface TableState {
  startingLife: number;
  /** Turno da mesa (toque duplo na moeda). Ausente em mesa antiga = 1. */
  turn?: number;
  seats: TableSeat[];
}

export interface UserSummary {
  id: number;
  name: string;
}

/** O deck do assento. Dono diferente do jogador = deck emprestado. */
export interface MatchDeckDto {
  id: string;
  name: string;
  owner: UserSummary;
}

export interface MatchPlayerDto {
  id: number;
  /** Retrato do deck no dia da partida — é daqui que estatísticas e mesa leem. */
  colors: string;
  commander: string;
  user: UserSummary;
  /** null em partida antiga, ou quando o deck foi apagado depois. */
  deck?: MatchDeckDto | null;
}

export interface MatchDto {
  id: number;
  matchDate: string;
  matchTime: number;
  isFun: boolean;
  winner: UserSummary | null;
  playersConnection: MatchPlayerDto[];
  /** Mesa salva no servidor (botão Salvar, automático ou encerramento). */
  tableState?: TableState | null;
  tableSavedAt?: string | null;
  /** Quando foi encerrada, com ou sem vencedor; null = aberta. Ausente na API de antes do H.4. */
  closedAt?: string | null;
}

/** Total geral do perfil (GET /matchs/total): só os três números, sem adversários nem playgroups. */
export interface OverallTotal {
    wins: number;
    total: number;
    winRate: number;
}

export interface UserStats {
  wins: number;
  losses: number;
  total: number;
  winRate: number;
}

export interface RankingEntry {
  userId: number;
  userName: string;
  wins: number;
  totalMatches: number;
  winRate: number;
}

export interface RecentDeck {
  commander: string;
  imageCard: string | null;
  colors: string;
  /**
   * Deck da partida mais recente com esse comandante; `null` quando ela não
   * tem vínculo com deck. Ausente na API de antes do placar por deck (H.3.3).
   */
  deckId?: string | null;
}

/* ─── Estatísticas por deck ──────────────────────────────────────
   Derivados no cliente a partir de MatchDto — não são DTOs. Um deck é um
   comandante: a chave de agrupamento é o nome normalizado (deckKey), porque é
   o que o app registra hoje e é como a mesa fala ("levei o Aang"). */

export interface DeckStats {
  /** deckKey normalizado — chave de agrupamento e da rota. */
  key: string;
  /** Grafia mais recente daquele deckKey. */
  commander: string;
  /** "U/B" da partida mais recente. */
  colors: string;
  wins: number;
  losses: number;
  /** wins + losses — partidas em andamento ficam fora. */
  total: number;
  /** 0–100, arredondado. */
  winRate: number;
  /** ISO da partida mais recente. */
  lastPlayed: string;
  /** Abaixo de 6 partidas o número existe, mas vem marcado. */
  smallSample: boolean;
  /** Comandante que parece digitação de teste ("fte", "gsg"): escondido atrás
   *  de um "mostrar N entradas", nunca apagado — é histórico do usuário. */
  invalid: boolean;
  /** Última partida há mais de 60 dias: vai para o fim, sem cor. */
  retired: boolean;
}

export interface TableSizeStat {
  label: '2' | '3-4' | '5-6';
  wins: number;
  total: number;
  winRate: number;
}

/** Presença na mesa, não duelo: "vs. Renatao" = "Renatao estava na mesa". */
export interface PlayerPresenceStat {
  userId: number;
  name: string;
  /** Cores do deck mais recente desse jogador — pinta o avatar. */
  colors: string;
  wins: number;
  total: number;
  winRate: number;
  smallSample: boolean;
}

export interface OpponentCommanderStat {
  commander: string;
  ownerName: string;
  wins: number;
  losses: number;
  total: number;
  winRate: number;
}

export interface DeckStatsDetail extends DeckStats {
  currentStreak: { type: 'win' | 'loss'; count: number };
  bestWinStreak: number;
  /** Até 12, mais antiga → mais recente. */
  recentResults: ('W' | 'L')[];
  /** Faixas com zero partidas não aparecem. */
  byTableSize: TableSizeStat[];
  avgDurationMin: number;
  /** Partidas com matchTime absurdo (> 300min) descartadas da média. */
  durationIgnored: number;
  fastestWinMin: number | null;
  byPlayer: PlayerPresenceStat[];
  byOpponentCommander: OpponentCommanderStat[];
}
