# Fase 11.1 — Correção pós-review (ciclo 1)

Repos: `MTG` e `MTG-ui`.

Gerada pela vertente A do `pr-review-guiado` (`--as-phase`) sobre os diffs `MTG 37b256a..HEAD` e
`MTG-ui 41bd795..HEAD`, revisados por um sub-agent de contexto zerado. Só entram aqui achados
**técnicos**; os de negócio/UX foram para o `H.3` da `inspecao-humana`.

## Objetivo

Fechar os seis achados técnicos do review: uma brecha de IDOR que fura o isolamento entre
playgroups, um caminho que deixa playgroup sem dono, uma ação administrativa com o papel conferido
fora da transação, um modo de falha do front que desliga a feature sem querer, uma lacuna no roteiro
da virada e do rollback, e um 500 com mensagem crua do banco no aceite do convite. Cada correção vem
com evidência de execução, não com a simples presença do patch.

## Passos de correção

1. **RV1.1 — `DELETE /users/:id` apaga qualquer conta (alta, segurança/IDOR).**
   - Onde: `MTG/src/controllers/user-controller.ts:90` (`deleteUser`), rota em
     `MTG/src/routers/user-router.ts`. O código é anterior à feature, mas o
     `test/isolamento.test.ts:334-335` declara a rota "da própria conta" e a conta como coberta.
   - Cenário: com os playgroups, qualquer pessoa cria conta e entra num playgroup próprio. Com essa
     sessão, `DELETE /users/<id de alguém da Magicria>` responde 204 e apaga a conta alheia, junto com
     os vínculos dela (cascade de `playgroup_members`). Um não-membro age sobre dado de outro
     playgroup, o que fere o RN-001.
   - Correção esperada: o mesmo guarda do `updateUser`. Id inválido → 400, `req.user.id !== id` →
     403 `{ message }`. Teste que prova: outra conta recebe 403 e a conta continua no banco; a própria
     conta (sem posse, ver RV1.2) recebe 204.

2. **RV1.2 — Apagar a conta do dono deixa o playgroup sem dono (média, correção/RN-003).**
   - Onde: `MTG/src/models/playgroup-member.ts:37` (`onDelete: "CASCADE"` em `user`) e
     `db/2026-12-04-playgroups.sql` (`fk_playgroup_members_user ... ON DELETE CASCADE`), combinados com
     `MTG/src/repositories/user-repository.ts:90` (`deleteUser`).
   - Cenário: o dono apaga a própria conta (ou alguém a apaga, enquanto o RV1.1 estiver aberto). O
     vínculo `owner` some no cascade e o playgroup fica sem nenhum dono. Ninguém mais consegue
     promover, transferir nem apagar.
   - Correção esperada: `deleteUser` recusa, com 500 `{ message }` (convenção de erro de negócio) ou
     um `PlaygroupError` 409 `owner-must-transfer`, quando a conta é `owner` de algum playgroup, com
     uma mensagem que mande transferir a posse ou apagar o playgroup antes. A conferência roda na mesma
     transação da remoção. Teste que prova: o dono recebe a recusa, o vínculo `owner` continua no
     banco, e depois de transferir a posse a remoção passa.

3. **RV1.3 — `rename` confere o papel fora da transação (média, concorrência/EC-011).**
   - Onde: `MTG/src/services/playgroup-service.ts:144` (`rename`). Usa
     `membershipOf` + `requireRole` + `playgroupRepository().update` sem passar pelo
     `withLockedPlaygroup` que as outras ações administrativas usam.
   - Cenário: o dono rebaixa um admin (`setRole` trava a linha do playgroup) ao mesmo tempo em que esse
     admin renomeia. O `rename` leu o papel `admin` antes do lock e grava o nome mesmo assim. Um membro
     comum acaba renomeando, o que a tabela de permissões não permite.
   - Correção esperada: `rename` dentro do `withLockedPlaygroup`, com `requireRole(caller, ["owner",
     "admin"])` e `manager.update(Playgroup, …)`. Teste que prova: `Promise.all([setRole(admin→member),
     rename(pelo admin)])` nunca termina com o nome trocado e o papel `member` ao mesmo tempo. O
     rename perdedor recebe 403 `forbidden-role`.

4. **RV1.4 — Falha passageira no `GET /playgroups` desliga a feature no front (média, correção/RN-006).**
   - Onde: `MTG-ui/src/app/shared/playgroup/playgroup.service.ts:64-67` (`load().catch` faz
     `enforced.set(false)`), mais `headerValue()` e o tratamento de `409 no-playgroup` em
     `MTG-ui/src/app/interceptors/auth.interceptors.ts:66`.
   - Cenário: com a chave ligada, a primeira chamada a `/playgroups` falha (cold start do Render,
     timeout, 5xx). O front passa a se comportar como se a chave estivesse desligada: o seletor some,
     `headerValue()` devolve `null` e as chamadas saem sem `X-Playgroup-Id`. A API então usa o
     vínculo mais antigo da conta. Quem tinha outro playgroup ativo vê e grava partidas no playgroup
     errado, e o RN-006 diz que a partida pertence a ele para sempre. Para conta sem playgroup, o
     `409 no-playgroup` chama `load()` de novo, que falha de novo e navega para `/dashboard`, que dá
     409 outra vez: um laço de navegação.
   - Correção esperada: só um `GET /playgroups` bem-sucedido decide `enforced`. Numa falha, o front
     mantém `enforced` como estava (`null` na primeira carga), continua mandando o ativo guardado no
     cabeçalho e agenda uma nova tentativa. O 404 de API antiga sem a rota ainda vale como `false`.
     Com a chave desligada, nada muda. Teste (spec com XHR falso) que prova: com `/playgroups`
     respondendo 503 e um `playgroup-id` guardado, a chamada seguinte a `/match` leva o
     `X-Playgroup-Id`. Com 404, não leva.

5. **RV1.5 — Partidas criadas com a chave desligada depois da virada somem ao ligar ou religar (média, correção/CA-011.3).**
   - Onde: `MTG/scripts/virada-playgroups.mjs:49-50` (recusa rodar de novo) e `:74` (só atribui as
     partidas `NULL` que existem no momento), mais `MTG/README.md:148-150` ("a virada não precisa ser
     refeita para religar").
   - Cenário: (a) entre o passo 3 (virada) e o fim do restart do passo 4, a API ainda roda com a chave
     desligada. Uma partida aberta nessa janela nasce com `playgroup_id NULL`. Depois que a chave
     liga, `canSee` a esconde, o `finishMatch` responde "Partida não encontrada" para a mesa aberta no
     celular, e ela fica fora do histórico e do ranking. (b) Num rollback seguido de religar, toda
     partida registrada durante o rollback some do mesmo jeito, e a virada não pode ser repetida.
     Contas criadas nessa janela também ficam sem vínculo.
   - Correção esperada: um modo idempotente de reconciliação, por exemplo
     `virada-playgroups.mjs --reconcile --owner-email=…` ou um script irmão. Numa transação, ele
     atribui à Magicria as partidas com `playgroup_id IS NULL` e, se o H.3 decidir assim, vincula
     como `member` as contas sem vínculo criadas na janela. O README manda rodá-lo logo depois do
     passo 4 e antes de religar a chave após um rollback, e a frase das linhas 148-150 sai. Prova
     esperada: no banco de teste, uma partida criada com a chave desligada depois da virada; com a
     reconciliação e a chave ligada, ela aparece em `GET /match` e no ranking da Magicria, e o
     retrato antes/depois não mostra diferença nas partidas antigas.

6. **RV1.6 — Aceitar convite de playgroup apagado no meio do caminho dá 500 com erro de banco (baixa, correção).**
   - Onde: `MTG/src/services/playgroup-service.ts:177-183` (`acceptInvite`: busca pelo token e depois
     `INSERT` fora de transação).
   - Cenário: o dono apaga o playgroup entre o `playgroupByToken` e o `INSERT INTO playgroup_members`.
     O `INSERT` viola `fk_playgroup_members_playgroup`, o erro não é `PlaygroupError` e o handler
     global responde 500 com a mensagem crua do Postgres. Deveria ser o 404 `invalid-invite` do
     FX-005.
   - Correção esperada: fazer a busca e o `INSERT` numa transação que trava a linha do playgroup
     (`SELECT … FOR UPDATE` pelo token), ou traduzir a violação de FK (`23503`) em `invalidInvite()`.
     Teste que prova: o aceite que corre junto com o `DELETE /playgroups/:id` recebe 404
     `invalid-invite` ou 200, nunca 500.

## Arquivos criados/alterados (previstos)

- `MTG/src/controllers/user-controller.ts`, `MTG/src/repositories/user-repository.ts`
- `MTG/src/services/playgroup-service.ts`
- `MTG/scripts/virada-playgroups.mjs` (ou um script de reconciliação novo), `MTG/README.md`
- `MTG/test/*.test.ts` (casos novos de RV1.1, RV1.2, RV1.3, RV1.5 e RV1.6)
- `MTG-ui/src/app/shared/playgroup/playgroup.service.ts`, `MTG-ui/src/app/interceptors/auth.interceptors.ts`
  e um spec

## Critérios de aceite

Ver `RV1.1` a `RV1.6` no `plan.json` (fase `correcao-pos-review-1`). Depois de corrigir, commitar,
pushar e re-revisar com um sub-agent novo (fase 11, passo 3).
