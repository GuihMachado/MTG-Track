# Fase 2 — API: página e filtros no histórico (fora da chave)

## Objetivo
`GET /match/user/:userId` passa a aceitar `?offset`, `?result` e `?commander`. Sem parâmetros, a resposta continua a de hoje.

## Passos
1. **Controller:**
   - `historyOffset()`: inteiro ≥ 0; qualquer valor inválido vale 0.
   - `historyResult()`: aceita `wins|losses|fun|open`; outro valor é ignorado.
   - `historyCommander()`: texto não vazio, normalizado.
   - Os três passam para o serviço.
2. **Serviço, primeira etapa (os ids):**
   - O `result` entra no SQL.
   - Com `commander`: `addSelect` do `mp.commander`, filtro no Node com a normalização de `deckKey` (trim, minúsculas, NFD sem marcas), e depois `slice(offset, offset + limit)`.
   - Sem `commander`: `offset` e `limit` vão no SQL.
3. **Teste novo:** `test/historico-pagina.test.ts`, no molde de `historico-limit.test.ts`. Cobre `C2.1` a `C2.3`.
   - Rodar a suíte inteira (`C2.4`).
4. **README:** documentar os parâmetros novos.
5. **Publicar:**
   - commit e push do MTG;
   - conferir de fora o Render: a rota sem login responde 401.
   - Não há SQL.

## Arquivos
- `MTG/src/controllers/match-controller.ts`
- `MTG/src/services/match-service.ts`
- `MTG/test/historico-pagina.test.ts` (novo)
- `MTG/README.md`

## Critérios
Ver `C2.1` a `C2.5` no `plan.json`.
