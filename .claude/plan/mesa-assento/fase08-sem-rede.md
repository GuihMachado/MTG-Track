# Fase 8 — Sem rede e outros celulares

## Objetivo
A mesa não perde nada por falta de rede, e explica quando outro celular encerrou a partida.

## Passos
1. **`ngOnInit` de `match.ts`, com a chave em qualquer posição:**
   - se o `GET` falha por rede (status 0) e há mesa guardada para o `matchId`, abre com ela e marca o salvamento como pendente;
   - sem mesa guardada, mostra a tela "Sem conexão" com "Tentar de novo" e "Ir ao painel";
   - limpar as chaves só em 404 ou com a partida encerrada.
2. **Ponto de "não salvo"** no centro da mesa quando `saveStatus.failed`:
   - o evento `online` dispara `saveTable(false)`;
   - Salvar sem rede mostra o aviso do copy deck.
3. **Fila de encerramento** (`localStorage['finish-pendente']` com `matchId` e payload):
   - **ao confirmar sem rede:** coroa, bloqueia a mesa e mostra o aviso;
   - **reenvio:** no `online`, ao abrir o app e após o login;
   - **200:** limpa a fila;
   - **400 de conflito:** mostra "Outro celular já encerrou esta partida" com o resultado de lá.
   - O painel mostra "Enviando" para o item da fila.
4. **Sessão expirada (401 no meio da partida):**
   - aviso com "Entrar";
   - a mesa e a fila ficam no `localStorage`;
   - depois do PIN, volta a `/match`.
   - Conferir `auth.interceptors.ts` para não limpar as chaves da mesa.
5. **Partida encerrada em outro celular, ao abrir:** aviso com o resultado e "Ir ao painel", em vez de sair calado.
6. **Verificação:** API parada ou DevTools offline, com logs de rede e prints.

## Arquivos
- `src/app/pages/match/match.ts`, `match.html`
- `src/app/pages/dashboard/dashboard.ts` (+ html)
- `src/app/interceptors/auth.interceptors.ts`
- um serviço novo para a fila (`src/app/pages/match/finish-queue.ts`) + spec

## Critérios
Ver `C8.1` a `C8.6` no `plan.json`.
