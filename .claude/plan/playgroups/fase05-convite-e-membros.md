# Fase 5 — API: convite, membros e ciclo de vida

Repo: `MTG`.

## Objetivo

Completar a API de playgroup: entrar pelo link, renovar o link, papéis, remover, sair, transferir a
posse e apagar — com a tabela de permissões da concepção valendo no servidor.

## Passos

1. `MTG/src/routers/invite-router.ts` + controller:
   - `GET /invites/:token` — **aberta**, com limitador por IP no molde do `authLimiter` de
     `app.ts`; devolve só `{ name }`. Token inexistente, renovado ou de playgroup apagado → a mesma
     resposta 404.
   - `POST /invites/:token/accept` — `authenticate`; cria o vínculo `member`; já membro → sucesso
     com `alreadyMember: true`, sem duplicar (o índice único garante).
2. Em `services/playgroup-service.ts`, cada operação numa transação que **relê o papel de quem
   chama e o estado do alvo dentro dela**:
   - `renewInvite` — dono ou admin; troca o token;
   - `setRole` — só o dono; `member` ↔ `admin`;
   - `removeMember(…, renewInvite)` — dono remove qualquer um menos a si; admin remove só `member`;
     o dono nunca é removido; alvo que já não é membro → sucesso com a lista atual (EC-008);
     `renewInvite: true` troca o token na mesma transação;
   - `leave` — membro e admin; o dono é recusado com a mensagem de transferir antes;
   - `transferOwnership` — só o dono; alvo vira `owner` e o antigo dono vira `admin`, na ordem que
     não viola o índice único parcial;
   - `remove(…, confirmName)` — só o dono, com o nome exato; o cascade leva vínculos, partidas
     (e `match_players`) e `house_rules`. Decks e coleção não são tocados.
3. Rotas em `playgroup-router.ts`: `POST /:id/invite/renew`, `PATCH /:id/members/:userId`,
   `DELETE /:id/members/:userId`, `POST /:id/leave`, `POST /:id/transfer`, `DELETE /:id`.
4. Papel insuficiente → `PlaygroupError` 403 com mensagem própria (distinta de `not-a-member`),
   para o front dizer "seu papel mudou" (EC-011).
5. Chave desligada: todas recusadas, como na fase 3.
6. Testes: a matriz de permissões inteira (3 papéis × cada ação), o convite, a transferência com
   consulta ao banco, o apagar com contagens antes/depois de decks e coleção, e as duas remoções
   em paralelo (`Promise.all`).

## Arquivos criados/alterados

- `MTG/src/routers/invite-router.ts`, `MTG/src/controllers/invite-controller.ts` (novos)
- `MTG/src/services/playgroup-service.ts`, `MTG/src/controllers/playgroup-controller.ts`,
  `MTG/src/routers/playgroup-router.ts`, `MTG/src/app.ts`
- `MTG/test/convite.test.ts`, `MTG/test/membros.test.ts` (novos)

## Critérios de aceite

Ver `C5.1` a `C5.10` no `plan.json`.
