# Fase 9.2 — Correção pós-review (ciclo 2)

## Objetivo
Corrigir os achados técnicos da segunda revisão por contexto limpo (pr-review-guiado --as-phase) sobre o diff 3e7e392^..2475b51 (MTG-ui) e b16ee33/821eec8 (MTG), sem mexer no que está decidido em `decisions`.

## Passos
1. **Mesa que não existe mais nunca sai do painel** (média): `src/app/pages/dashboard/dashboard.ts:231-233`.
   - `settleLocalTable` trata o erro de `GET /match/:id` com `isClosedTableError`, que só aceita **400** com "encerrada|não encontrada". Mas `GET /match/:id` responde **404 `{ message: "Match not found" }`** quando a partida não existe ou a pessoa não a vê mais (`MTG/src/controllers/match-controller.ts:59`; `canSee` falso quando ela saiu do playgroup da partida, ou o playgroup foi apagado). Resultado: a mesa do celular fica para sempre no cartão "Mesa aberta", com um GET a cada leitura do painel. Antes do 2475b51 ela era apagada; a fase 9.1, passo 1, pedia "400/404 'Partida não encontrada.' → limpa sem o aviso". A mesa (`match.ts:280`) já apaga no 404.
   - Correção: no erro do GET, `status === 404` (HttpErrorResponse) também chama `dropLocalTable()`, sem o aviso de "outro celular". Manter o `isClosedTableError` para o 400 e não apagar com status 0, 401 ou 5xx.
   - Spec do painel (ou de uma função pura extraída, por exemplo `settleOutcome(errorOrMatch)`) cobrindo: 404 → apaga calado; 0/500 → não apaga; 200 fechada → apaga e avisa; 200 aberta → não mexe.
2. **Comentários que contradizem o código depois do 9.1** (baixa):
   - `src/app/pages/dashboard/dashboard.ts:211-214`: sobra o docblock antigo ("já fechou no servidor... a mesa do celular é apagada") empilhado sobre o novo de `settleLocalTable`. Apagar o antigo.
   - `src/app/pages/dashboard/open-tables.ts:37`: o docblock antigo de `closedLocal` ficou acima do novo de `unlistedLocal`. Apagar o antigo.
   - `src/app/pages/new-match/pending-open-table.ts:19-24`: o doc de `pendingOpenTable` ainda diz "só quando... mudaram depois do último salvamento (`updatedAt > syncedAt`)", e o tipo ainda lê `updatedAt`/`syncedAt` sem usar. Reescrever o doc (envia sempre que os assentos são da partida do `matchId`) e tirar os campos mortos do tipo.
3. **Verificação:** `ng test` verde; `npm run build` sem erro de orçamento novo; evidência de runtime do item 1.

## Arquivos
- `src/app/pages/dashboard/dashboard.ts`, `open-tables.ts`, `open-tables.spec.ts` (ou spec nova do painel)
- `src/app/pages/new-match/pending-open-table.ts`

## Critérios
Ver `F9.2.1` e `F9.2.2` no `plan.json`.
