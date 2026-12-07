# Fase 10.1 — Correção pós-review (ciclo 1)

## Objetivo
Fechar os achados técnicos da revisão de contexto limpo sobre o diff da feature (MTG-ui `c89882d..bfd7770`, MTG `edc5d14`). Os achados de negócio/UX não entram aqui: foram para o `H.3`.

## Passos de correção

1. **Fila de encerramento sem nova tentativa com a rede "ligada"** (`finish-queue.ts:115`, `match.ts:947`).
   - **Hoje:** o reenvio só sai no evento `online`, ao abrir o app e no login. Um tempo esgotado de 10 s com o aparelho online (o Render acordando) deixa a mesa travada em "Enviando". Não há saída até recarregar.
   - **Correção:** com item na fila, tentar de novo sozinho em intervalos (por exemplo, recuo de 5 s, 15 s, 30 s, até 60 s), além do `online`. O intervalo para quando a fila esvazia e não dispara dois envios ao mesmo tempo (`sending`).

2. **Falha que não é rede nem conflito apaga o resultado** (`finish-queue.ts:161-173`).
   - **Hoje:** 5xx, 403 `not-a-member`, 409 `no-playgroup` e o 400 sem `closedAt` limpam a fila e rodam `releaseTable`. O resultado e a mesa somem do celular.
   - **Correção:** 5xx, 403 e 409 seguem guardados para a próxima tentativa, como no caso sem rede. Só um 400 definitivo descarta. Mesmo nesse caso, a mesa guardada não é apagada antes de a pessoa ver o aviso.
   - **Spec:** atualizar `finish-queue.spec.ts`.

3. **Falha "other" deixa a mesa travada** (`finish-queue.ts:173`, `match.ts` `onQueueSettled`).
   - **Hoje:** quando a fila desiste, `settled` não emite. `queuedFinish` fica `true` e a camada `.queued-lock` cobre a mesa sem nenhum botão.
   - **Correção:**
     - emitir `settled` com um `kind` de recusa;
     - a mesa destrava, ou mostra o `leaveNotice` com "Ir ao painel";
     - o painel relê a lista.

4. **Conflito fora da mesa fica calado** (`finish-queue.ts:166`, `dashboard.ts:67`).
   - **Hoje:** `settled.observed` é verdadeiro sempre que o painel está vivo, porque ele assina no construtor. O aviso "Outro celular já encerrou esta partida" não aparece no painel.
   - **Correção:** decidir pelo que a mesa aberta reporta. Por exemplo, `match.ts` marca na fila que está esperando aquele `matchId`, em vez de contar assinantes.

5. **A pergunta "qual mesa usar" é pulada depois de recarregar** (`match.ts:445`, `match.ts:564`).
   - **Hoje:** com `restoreChoice` aberto, `restoreTable` chama `persistSeats(false)` com `saveStatus.savedAt = serverAt`. Isso grava `syncedAt` = a hora da mesa do outro celular. Qualquer toque durante a pergunta faz o mesmo. Se a pessoa recarregar antes de responder, a abertura seguinte vê `continuation` e usa a mesa local sem perguntar. O autosave então sobrescreve a mesa mais nova do outro celular.
   - **Correção:** enquanto a pergunta está aberta, `syncedAt` mantém o valor anterior. Ele só avança quando a pessoa escolhe ou quando um PUT dá 200.

6. **Fila de outra conta no painel** (`session.service.ts:131-134`, `dashboard.ts:61`, `finish-queue.ts:107`).
   - **Hoje:**
     - `claimTable` apaga `finish-pendente` do `localStorage`, mas o sinal `FinishQueue.pending` continua com o item;
     - `clear()` (sair) não mexe na fila.
     - Resultado: outra conta que entra vê "Vitória de … · Enviando" de uma partida que não é dela, e essa partida some da lista.
   - **Correção:**
     - a limpeza da fila passa pelo `FinishQueue`, por exemplo um `FinishQueue.dropIfNotOwner(userId)` chamado no `signIn`;
     - o painel só mostra o item quando `item.userId` é a conta atual.
   - **Fora desta correção:** se sair da conta deve descartar a fila da própria conta é decisão do `H.3`. Aqui só se garante que outra conta não veja nem herde o item.

7. **API: encerramentos simultâneos** (`MTG/src/services/match-service.ts:382-407`).
   - **Hoje:** o código lê o estado e depois salva, sem trava. Dois `PATCH /finish` com resultados diferentes ao mesmo tempo respondem 200 aos dois, e vale o último. O contrato idempotente com conflito quebra.
   - **Correção:** gravar com update condicional, por exemplo `UPDATE matches SET winner_id=…, closed_at=now(), … WHERE id=$1 AND closed_at IS NULL AND winner_id IS NULL`. Com 0 linhas afetadas, reler e cair na regra idempotente/`MatchClosedConflict`. Outra saída é uma transação com `pessimistic_write`.
   - **Teste:** um caso novo em `test/mesa-fechada.test.ts` com dois envios em paralelo.

8. **Esqueleto eterno com a fila e sem snapshot** (`match.ts:227-232`).
   - **Hoje:** se `openFromPhone` falha (sem `match-snapshot`), `loading` nunca sai de `true`.
   - **Correção:** sem snapshot, cair no `load()` normal, ou mostrar a tela de "Enviando"/"Sem conexão" com saída.

9. **Desfazer depois de Recomeçar volta a vida de antes** (`life-grid.ts:597`).
   - **Hoje:** uma variação de vida ainda na janela de 6 s, desfeita depois de "Recomeçar", restaura o `before` absoluto daquele assento, de antes do recomeço.
   - **Correção:** ao recomeçar, ou quando a vida muda por fora do assento, as variações abertas saem ou perdem o desfazer.

## Verificação
- Cada passo com evidência de runtime: navegador com a API parada, a API lenta ou devolvendo 5xx, logs de rede, `localStorage` e banco. Para o 7, o teste da API com envios em paralelo.
- `ng test` e `npm test` da API limpos.
- Specs novas onde a lógica é pura (`finish-queue`, `match-status`, `float-deltas`).

## Critérios
Ver `CR1.1` a `CR1.9` no `plan.json`.
