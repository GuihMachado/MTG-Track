# Fase 3 — Painel pede só o que mostra (fora da chave)

## Objetivo
O Painel deixa de baixar o histórico inteiro. A tela não muda.

## Passos
1. `match-service.ts` do front: `getMatchesByUser(userId, { limit, offset, result, commander })`, montando a query só com o que vier.
2. `dashboard.ts`: trocar a chamada sem parâmetro por duas.
   - `?result=open&limit=50` alimenta `openTables`.
   - `?limit=6` alimenta as Últimas partidas, que continuam tirando a pendente e cortando em 5.
   - Conferir o caso da mesa do celular fora da lista: `unlisted` e `getMatchById`.
3. Ajustar os specs de `open-tables` se a entrada mudar de forma.
4. Provar `C3.1` e `C3.2` com a API da fase 2.
5. Pushar só depois de conferir que o Render publicou a fase 2.

## Arquivos
- `src/app/services/match-service.ts`
- `src/app/pages/dashboard/dashboard.ts` (e `open-tables.ts` + spec, se preciso)

## Critérios
Ver `C3.1` e `C3.2` no `plan.json`.
