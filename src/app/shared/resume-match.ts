/**
 * Grava a partida como a mesa deste celular, antes de abrir /match: é o
 * "Voltar à mesa" do painel, da linha de Partidas e do detalhe.
 */
export function rememberOpenTable(matchId: number, matchDate: string | number): void {
  localStorage.setItem('matchId', String(matchId));
  const start = typeof matchDate === 'number' ? matchDate : new Date(matchDate).getTime();
  localStorage.setItem('match-start', String(Number.isNaN(start) || start <= 0 ? Date.now() : start));
}
