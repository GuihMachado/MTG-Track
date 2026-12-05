# Fase 4 — API: isolamento dos dados de jogo

Repo: `MTG`. É a fase que cumpre a RN-001.

## Objetivo

Com a chave ligada, nenhuma rota de jogo devolve nem altera dado de um playgroup para quem não é
membro atual dele. Com a chave desligada, nada muda.

## Passos

1. `MTG/src/middlewares/playgroup-middleware.ts`: com a chave ligada, resolve o playgroup do
   cabeçalho `X-Playgroup-Id` (ausente → vínculo mais antigo), confere a filiação e põe
   `req.playgroup = { id, role }`; recusa com `PlaygroupError` (403 `not-a-member`, 409
   `no-playgroup`). Com a chave desligada, passa direto sem `req.playgroup`. Estender o tipo de
   `Request` onde `auth-middleware.ts` já declara `req.user`.
2. Aplicar o middleware em `app.ts`/routers: `/match` (menos as rotas por id — passo 4),
   `/house-rules`, `GET /users`, `GET /decks/table`, `POST /decks/player/:userId`.
3. `services/match-service.ts` — cada método recebe o playgroup opcional e filtra quando ele vem:
   - `getAllMatches`, `getMatchesByUser`, `getUserRecentDecks`, `getUserStats`: só partidas do
     playgroup; em `user/:userId*` o alvo precisa ser a própria conta ou membro atual;
   - `getRanking`: parte dos **membros atuais** do playgroup e junta só as partidas dele, mantendo
     o filtro no `ON` (jogador sem vitória continua listado com zero);
   - `startMatch`: grava o playgroup; todos os jogadores precisam ser membros atuais e os decks, de
     membros atuais (`decksFor`).
4. Rotas por id (`getMatch`, `finishMatch`, `saveTable`): carregam o playgroup da partida e
   conferem a filiação de quem chama **nele**; fora → mesma resposta de partida inexistente. O
   vencedor continua sendo "um dos jogadores da partida", membro atual ou não (EC-004).
5. `services/house-rules-service.ts`: `getRules`, `updateRules`, `resetRules` por playgroup; a
   semente preguiçosa cria o documento padrão do playgroup na primeira leitura. Chave desligada:
   linha de menor id.
6. `repositories/user-repository.ts` + `controllers/user-controller.ts`: `GET /users` devolve só
   membros do playgroup ativo; `GET /users/:id` só para a própria conta ou quem divide playgroup.
7. `services/deck-service.ts`: `tableDecks` restrito a decks de membros do playgroup ativo, e
   `lastDeckByUser` restrito às partidas dele; `createDeckFor` exige que o dono seja membro.
8. Total geral: rota nova (ex.: `GET /match/total`, antes de `/:id` no router) devolvendo só
   `{ wins, total, winRate }` sobre as partidas finalizadas, não-4Fun, dos playgroups de que a
   conta é membro hoje.
9. Suíte de isolamento em `MTG/test/isolamento.test.ts`: dois playgroups com contas e partidas
   próprias + uma conta sem playgroup. A suíte **enumera todas as rotas** de `match-router.ts`,
   `house-rules-router.ts`, `user-router.ts` e `GET /decks/table` — uma rota nova sem caso de teste
   deve falhar a suíte.
10. Suíte de regressão com a chave desligada + retrato comparado com o de referência.

## Arquivos criados/alterados

- `MTG/src/middlewares/playgroup-middleware.ts` (novo)
- `MTG/src/app.ts`, `MTG/src/routers/match-router.ts`, `MTG/src/controllers/match-controller.ts`,
  `MTG/src/services/match-service.ts`, `MTG/src/controllers/house-rules-controller.ts`,
  `MTG/src/services/house-rules-service.ts`, `MTG/src/controllers/user-controller.ts`,
  `MTG/src/repositories/user-repository.ts`, `MTG/src/controllers/deck-controller.ts`,
  `MTG/src/services/deck-service.ts`, `MTG/src/interfaces/match-interface.ts`
- `MTG/test/isolamento.test.ts`, `MTG/test/chave-desligada.test.ts` (novos)

## Critérios de aceite

Ver `C4.1` a `C4.10` no `plan.json`.
