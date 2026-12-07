# Fase 3 — API: `?limit` no histórico da pessoa

## Objetivo
`GET /match/user/:userId?limit=N` devolve só as N partidas mais recentes. Sem o parâmetro, a resposta é a de hoje.

## Passos
1. `match-controller.ts` (`getMatchesByUserId`): ler `req.query.limit`.
   - **Inteiro de 1 a 50:** usa o valor.
   - **Acima de 50:** 50.
   - **Ausente ou inválido:** sem limite.
2. `match-service.ts` (`getMatchesByUser`): parâmetro opcional `limit` aplicado com `take`, depois do `order id DESC`.
3. Teste em `MTG/test/historico-limit.test.ts`, no padrão de `test/helpers.ts`.
4. Front: `MatchService.getMatchesByUser(userId, opts?)` passa `limit` quando vier.
5. `npm test`, commit e push da API. Conferir o Render de fora: a rota sem login responde 401.

## Arquivos
- `MTG/src/controllers/match-controller.ts`, `MTG/src/services/match-service.ts`
- `MTG/test/historico-limit.test.ts` (novo)
- `MTG-ui/src/app/services/match-service.ts`

## Critérios
Ver `C3.1`, `C3.2` e `C3.3` no `plan.json`.
