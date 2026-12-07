# Fase 9.1 — Correção pós-review (ciclo 1)

## Objetivo
Corrigir os achados técnicos da revisão por contexto limpo (pr-review-guiado --as-phase) sobre o diff 349cf7a..b09bee7 (MTG-ui) e b16ee33 (MTG), sem mexer no que está decidido em `decisions`.

## Passos
1. **Painel apaga mesa que não fechou** (alta) — `src/app/pages/dashboard/open-tables.ts:179` e `dashboard.ts:214`.
   - Hoje `closedLocal` = "a mesa do celular não está entre as abertas do histórico". Esse histórico é só das partidas **em que a pessoa logada joga**, no **playgroup ativo**. Uma mesa aberta em que o dono do celular não senta (a API aceita), ou de outro playgroup (trocar de playgroup relê o painel), é dada como encerrada: `clearLocalTable` apaga `match-seats`/`match-snapshot` (vidas ainda não salvas) e o aviso diz "encerrada em outro celular", o que é falso.
   - Correção: só concluir que fechou depois de perguntar pela partida. Quando a mesa do celular não está na lista, `GET /match/:id` (`matchService.getMatch`): `closedAt` ou `winner` → limpa e avisa como hoje; 400/404 "Partida não encontrada." → limpa sem o aviso de "outro celular"; aberta → não limpa nada, e o cartão continua sendo o da mesa do celular (com "Mais N" contando as do servidor); erro de rede → não limpa nada.
   - Spec de `openTables`/painel cobrindo: mesa do celular sem o dono no assento, mesa de outro playgroup, mesa encerrada de fato.
2. **Enter no Voltar à mesa dispara as duas ações** (baixa) — `src/app/pages/dashboard/dashboard.html:16-17`.
   - O cartão (`role="link"`, `(keydown.enter)="openDetail(card)"`) envolve o botão; Enter no botão borbulha e navega para `/matchs/:id` antes de o clique do botão navegar para `/match` (o "Mais N" já para a propagação; o botão não).
   - Correção mínima: `(keydown.enter)="$event.stopPropagation()"` no botão. Melhor: tirar `role="link"` do contêiner (controles interativos dentro de um link são ARIA inválido) e levar o detalhe para um alvo próprio, mantendo o clique na área livre do cartão.
3. **Relógios diferentes decidem se a mesa aberta vai ao servidor** (baixa) — `src/app/pages/new-match/pending-open-table.ts:47`.
   - `updatedAt` é `Date.now()` do celular; `syncedAt` é o `savedAt` do servidor (match.ts:532). Com o celular atrasado em relação ao Render, mudanças feitas nesse intervalo depois do último salvamento parecem salvas, o PUT é pulado e a partida nova sobrescreve a mesa.
   - Correção: salvar sempre que houver assentos da partida do `matchId` (o PUT é idempotente e só acontece ao começar outra partida), ou comparar com um carimbo de sincronização gravado com o relógio do celular.
4. **Verificação:** `ng test` e `npm test` verdes; `npm run build` sem erro de orçamento novo; evidência de runtime de cada item (abaixo).

## Arquivos
- `src/app/pages/dashboard/open-tables.ts`, `open-tables.spec.ts`, `dashboard.ts`, `dashboard.html`
- `src/app/pages/new-match/pending-open-table.ts`, `pending-open-table.spec.ts`

## Critérios
Ver `F9.1.1` a `F9.1.3` no `plan.json`.
