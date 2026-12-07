# Fase 2 — Salvar a mesa aberta antes de começar outra (fora da chave)

## Objetivo
Começar uma partida nova nunca mais apaga a mesa aberta do celular sem salvá-la.

## Passos
1. **Função pura `pendingOpenTable(storage)`** em `pages/new-match/pending-open-table.ts`, com spec:
   - lê `matchId`, `match-seats` e `match-starting-life`;
   - devolve `{ matchId, tableState }` só quando `match-seats.matchId === matchId` e `updatedAt > (syncedAt ?? 0)`;
   - reusa `toTableState` de `pages/match/table-state.ts`.
2. **`start()` de `new-match.ts`:**
   - com `pendingOpenTable`, chama `MatchService.saveTable` antes de `startMatch`;
   - 200, ou 400 de partida encerrada, segue;
   - outro erro para, sem `POST`, e mostra a linha acima do botão: "Não foi possível salvar a mesa aberta. Tente de novo.";
   - o botão fica em "Iniciando…" durante os dois pedidos.
3. **Vale com a chave em qualquer posição.** Com a chave desligada, a linha acima do botão pode ser o toast de hoje, com o mesmo texto.
4. **Verificação:** rede (`PUT` antes do `POST`) e `psql` do `tableState` da aberta.

## Arquivos
- `src/app/pages/new-match/pending-open-table.ts` (novo) + spec
- `src/app/pages/new-match/new-match.ts`, `.html`
- `src/app/pages/match/table-state.ts` (só se precisar exportar algo)

## Critérios
Ver `C2.1` a `C2.5` no `plan.json`.
