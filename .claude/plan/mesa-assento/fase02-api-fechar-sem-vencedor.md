# Fase 2 — API: fechar sem vencedor e encerramento repetível

## Objetivo
A partida passa a ter uma marca de encerrada (`closed_at`). O `PATCH /finish` aceita fechar sem vencedor e responde de forma previsível a repetições e conflitos.

## Passos
1. `MTG/db/2026-12-xx-partida-encerrada.sql` (data real do dia):
   - `ALTER TABLE matches ADD COLUMN closed_at timestamptz NULL`;
   - `UPDATE matches SET closed_at = "matchDate" WHERE winner_id IS NOT NULL`.
   - Rodar no banco local.
2. `src/models/match.ts`: coluna `closedAt` (`name: "closed_at"`, `timestamptz`, nula). Conferir com `npm run db:check`.
3. `src/interfaces/match-interface.ts`: `FinishMatch.winnerId` opcional ou `null`.
4. `finishMatch` em `src/services/match-service.ts`:
   - partida com `closedAt` e o mesmo resultado → retorna sem alterar;
   - partida com `closedAt` e resultado diferente → erro de negócio com o resultado gravado;
   - sem vencedor → grava só `closedAt` e a mesa final;
   - com vencedor → valida jogador como hoje e grava os dois.
5. `match-controller.ts`:
   - o conflito responde 400 com `{ message, winnerId, closedAt }`;
   - os demais erros seguem a regra atual dos endpoints de partida.
6. `saveTable`: recusar por `closedAt`, além de `winner`.
7. Ranking e estatísticas já filtram `winner_id IS NOT NULL`; conferir que a partida fechada sem vencedor não entra. A resposta de partida passa a incluir `closedAt`.
8. Testes em `MTG/test/mesa-fechada.test.ts`, seguindo `test/helpers.ts`.
9. **Não pushar a API.** O push espera Guilherme rodar o SQL em produção (`H.4`). O commit fica local, e o `plan.json` do front registra o estado.

## Arquivos
- `MTG/db/2026-12-xx-partida-encerrada.sql` (novo)
- `MTG/src/models/match.ts`, `src/interfaces/match-interface.ts`, `src/services/match-service.ts`, `src/controllers/match-controller.ts`
- `MTG/test/mesa-fechada.test.ts` (novo)

## Critérios
Ver `C2.1` a `C2.5` no `plan.json`.
