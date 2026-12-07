# Fase 3 — Front: partida fechada sem vencedor no histórico

## Objetivo
O front para de tratar como "em andamento" a partida fechada sem vencedor e a mostra como fora do ranking. Isso vale com a chave em qualquer posição: só aparece quando existe uma partida assim.

## Passos
1. Modelo de partida do front: acrescentar `closedAt: string | null`.
2. Um helper em `src/app/shared/`, `isOpen(match) = !match.closedAt && !match.winner`. Ele aceita API antiga sem `closedAt` até a virada.
3. Trocar as decisões de "aberta = sem vencedor" por esse helper:
   - `dashboard.ts`, que pula as partidas sem vencedor no placar e na sequência;
   - `matches.ts`;
   - `match-detail-view.ts` e `match-detail.html`;
   - `stats.ts`;
   - `deck-stats.ts`;
   - `match-card.component.ts`;
   - a checagem de `match.winner` em `match.ts` (`ngOnInit`).
4. Marca "Sem vencedor · fora do ranking" no cartão e no detalhe, com o texto do copy deck.
5. Specs das contas com uma partida fechada sem vencedor.

## Arquivos
- `src/app/pages/dashboard/dashboard.ts`, `src/app/pages/matches/matches.ts`, `match-detail/*`, `src/app/pages/stats/stats.ts`, `src/app/shared/deck-stats.ts`, `src/app/shared/match-card/*`, `src/app/pages/match/match.ts`
- modelo de partida (onde `MatchDto` está declarado)

## Critérios
Ver `C3.1`, `C3.2` e `C3.3` no `plan.json`.
