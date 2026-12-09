/** "1 jogo", "0 jogos", "12 jogos": o número com o substantivo no singular só quando é 1. */
export function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

/** Placar por extenso: "12 vitórias · 8 derrotas · 60%" (#36). */
export function scoreLine(wins: number, losses: number, rate: number): string {
  return `${plural(wins, 'vitória', 'vitórias')} · ${plural(losses, 'derrota', 'derrotas')} · ${rate}%`;
}
