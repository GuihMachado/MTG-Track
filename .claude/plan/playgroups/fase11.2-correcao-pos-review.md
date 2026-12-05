# Fase 11.2 — Correção pós-review (ciclo 2)

Repos: `MTG` e `MTG-ui`.

Gerada pela vertente A do `pr-review-guiado` (`--as-phase`) sobre os diffs das correções do ciclo 1
(`MTG` d41cfda, `MTG-ui` 343e3f5) e os diffs completos da feature (`MTG 37b256a..HEAD`,
`MTG-ui 41bd795..HEAD`). Um sub-agent de contexto zerado fez a revisão. Só entram aqui achados
**técnicos**. Os de negócio/UX foram para o `H.3` da `inspecao-humana`.

Situação do ciclo 1: RV1.1, RV1.3 e RV1.6 estão fechados. RV1.2, RV1.4 e RV1.5 ficaram incompletos.
Os três passos abaixo cobrem essas lacunas.

## Objetivo

Fechar três brechas que as correções do ciclo 1 deixaram:

- uma corrida entre apagar a conta e transferir a posse, que ainda deixa o playgroup sem dono;
- uma reconciliação que joga na Magicria partidas de outros playgroups;
- um laço de aviso e navegação no front quando a lista de playgroups falha e o ativo guardado foi
  revogado.

Cada correção vem com evidência de execução, não com a simples presença do patch.

## Passos de correção

1. **RV2.1 — Apagar a conta enquanto alguém transfere a posse para ela deixa o playgroup sem dono (média, concorrência/RN-003; resto do RV1.2).**
   - Onde: `MTG/src/repositories/user-repository.ts:97-114` (`deleteUser`) e
     `MTG/src/services/playgroup-service.ts:305-319` (`transferOwnership`).
   - O que falta: o `SELECT … WHERE role = 'owner' FOR UPDATE` do `deleteUser` só trava vínculos que
     **já** são `owner`. Ele não trava a linha do playgroup que o `withLockedPlaygroup` usa, e por isso
     as duas transações não se enxergam.
   - Cenário A (a transferência começa primeiro): o dono transfere para B (B ainda é `member`). Na
     mesma hora, B apaga a própria conta. O `SELECT` de B não acha vínculo `owner` e não espera. O
     cascade do `DELETE FROM users` espera o lock da linha de B. A transferência faz commit e B vira
     `owner`. Em seguida o cascade apaga essa linha. O playgroup fica sem dono.
   - Cenário B (a remoção começa primeiro): B apaga a conta e o cascade trava a linha de B, ainda sem
     commit. O dono transfere: o `targetOf` ainda vê B, o dono vira `admin` e o `UPDATE` de B espera.
     A remoção faz commit, o `UPDATE` afeta 0 linhas e a transferência faz commit mesmo assim. O
     playgroup fica sem dono.
   - Correção esperada:
     - No `deleteUser`, antes de conferir o papel, travar as linhas de `playgroups` de todos os
       vínculos da conta (`SELECT p.id FROM playgroups p JOIN playgroup_members pm ON
       pm.playgroup_id = p.id WHERE pm.user_id = $1 ORDER BY p.id FOR UPDATE OF p`). É a mesma ordem
       de lock do `withLockedPlaygroup`, o que evita deadlock.
     - Como defesa extra, o `transferOwnership` confere `affected === 1` no `UPDATE` do alvo. Se der
       0, lança `memberNotFound()` e a transação inteira volta.
   - Teste que prova: um teste para cada ordem, usando o padrão `lockPlaygroup`/`sleep` do
     `test/correcao-review.test.ts`, que segura uma transação enquanto a outra roda. Nas duas ordens,
     o playgroup termina com exatamente um `owner`: ou a transferência é recusada com 404
     `member-not-found`, ou a remoção é recusada com 409 `owner-must-transfer`.

2. **RV2.2 — A reconciliação atribui à Magicria partidas de outros playgroups (média, correção/RN-006; resto do RV1.5).**
   - Onde: `MTG/scripts/virada-playgroups.mjs:76-79` (`UPDATE matches SET playgroup_id = $1 WHERE
     playgroup_id IS NULL`) e `MTG/README.md:156-160` (roteiro do rollback).
   - Cenário: depois que a feature valeu por um tempo, já existem outros playgroups. Durante um
     rollback, membros de um playgroup "Quinta" (que não estão na Magicria) jogam: as partidas nascem
     com `playgroup_id NULL`. Ao religar, o README manda rodar `--reconcile`. O script move **todas**
     essas partidas para a Magicria. Elas entram no histórico e no ranking da Magicria, aparecem para
     quem não jogou, e somem da Quinta. O RN-006 diz que a partida pertence ao playgroup para sempre,
     e a correção só sai com SQL manual.
   - Correção esperada:
     - Atribuir à Magicria só as partidas `NULL` em que **todos** os jogadores (`match_players`) são
       membros atuais da Magicria.
     - As outras ficam `NULL`. O script lista cada uma (id, data, jogadores) e um total
       ("N partidas ambíguas não atribuídas").
     - O README explica o que fazer com elas. O destino padrão fica com o H.3 (B6).
     - A saída continua idempotente.
   - Teste que prova: no banco de teste, com a chave desligada depois da virada, criar duas
     partidas. Uma só com membros da Magicria, que deve ser atribuída e aparecer em `GET /match` da
     Magicria. Outra só com membros de um playgroup "Quinta", que deve continuar `NULL`, aparecer na
     lista de ambíguas da saída e não aparecer em `GET /match` nem no ranking da Magicria.

3. **RV2.3 — `lostAccess` com a lista falhando entra em laço de aviso e navegação (baixa, correção; regressão do RV1.4).**
   - Onde: `MTG-ui/src/app/shared/playgroup/playgroup.service.ts:145-154` (`handleLostAccess`) e o
     `403 not-a-member` em `MTG-ui/src/app/interceptors/auth.interceptors.ts:63-65`.
   - O que mudou: depois do RV1.4, uma falha no `GET /playgroups` mantém o ativo guardado no
     cabeçalho. Isso está certo, mas o `handleLostAccess` não sabe se a recarga funcionou.
   - Cenário: a conta foi removida do playgroup ativo, e o `GET /playgroups` está falhando (5xx, por
     exemplo) enquanto as rotas de jogo respondem. Sequência:
     1. Uma chamada responde 403 `not-a-member` e dispara o `lostAccess`.
     2. O `load()` falha e o id revogado continua ativo.
     3. O aviso aparece (com `enforced` já `true`, ele diz "Agora você está em <o mesmo revogado>"), e
        o app navega para `/dashboard`.
     4. O dashboard manda o mesmo id, recebe 403 de novo e o ciclo recomeça.

     Antes do RV1.4, a falha desligava o cabeçalho e o ciclo parava. O `409 no-playgroup` ganhou essa
     guarda no ciclo 1; o `403` não ganhou.
   - Correção esperada:
     - O `load()` informa se recebeu resposta (devolve `boolean`, ou expõe um signal `lastLoadOk`).
     - Se a recarga falhou, o `handleLostAccess` tira da lista o id que a API acabou de recusar e
       aplica `setActive(chooseActive(null, listaSemEle))`. Ele avisa uma vez só e não volta a navegar
       enquanto a lista não responder.
     - Com a chave desligada, nada muda.
   - Teste que prova: um spec com XHR falso (`HttpTestingController` + fake timers). Com
     `/playgroups` respondendo 503 e um `/match` respondendo 403 `not-a-member` para o id guardado,
     o app mostra um único aviso, navega no máximo uma vez, e a chamada seguinte a `/match` sai sem o
     id revogado no `X-Playgroup-Id`.

## Arquivos criados/alterados (previstos)

- `MTG/src/repositories/user-repository.ts`, `MTG/src/services/playgroup-service.ts`
- `MTG/scripts/virada-playgroups.mjs`, `MTG/README.md`
- `MTG/test/correcao-review.test.ts` (ou um arquivo irmão, com os casos de RV2.1 e RV2.2)
- `MTG-ui/src/app/shared/playgroup/playgroup.service.ts`, e um spec (pode estender
  `playgroup-load.spec.ts`)

## Critérios de aceite

Ver `RV2.1` a `RV2.3` no `plan.json` (fase `correcao-pos-review-2`). Depois de corrigir: commitar,
pushar e re-revisar com um sub-agent novo (fase 11, passo 3).
