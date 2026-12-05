# Playgroups — contexto e arquitetura

Produto, personas, fluxos, regras e casos de borda: [`00-concepcao.md`](00-concepcao.md). Este
arquivo cobre só o **como**. Estado e critérios: `plan.json`.

## Context

O MTG Track tem um ambiente único: qualquer conta vê partidas, ranking, estatísticas, Regras da Casa
e decks de todas as outras. Outro grupo de pessoas vai passar a usar o mesmo app. A entrega cria o
**playgroup** — ambiente isolado por grupo — e transforma o ambiente atual no playgroup **Magicria**
sem alterar nenhum número.

Resultado esperado: conta de fora não vê nada da Magicria; dois playgroups têm rankings
independentes; convidado entra pelo link sem ajuda; quem já usa o app não nota diferença.

## Dois repositórios, um plano

| Pasta | Remoto | Papel |
|---|---|---|
| `D:\Projetos\MTG-track\MTG` | `GuihMachado/MTG` | API (Express 5 + TypeORM + PostgreSQL), deploy no Render |
| `D:\Projetos\MTG-track\MTG-ui` | `GuihMachado/MTG-Track` | Front (Angular 21 zoneless), deploy na Vercel. **Guarda este plano e o ledger** |

A pasta-mãe `D:\Projetos\MTG-track` é um repo acidental que **não se commita nem se pusha**.
`CONTEXT.md` mora nela, fora dos dois repos.

Nos arquivos de fase, caminho começando por `MTG/` ou `MTG-ui/` é relativo à pasta-mãe.

## Regras de execução (o executor honra)

1. **Fase fecha com commit + push, direto na `master`** (decisão `direto-na-master`). Uma fase só
   está concluída com: todos os critérios `met:true` com `evidence` de saída real; `status:"done"`
   no `plan.json`; commit; push. Como são dois repos, "código e `plan.json` no mesmo commit" vale
   assim: fase de front → um commit no `MTG-ui` com código + `plan.json`; fase de API → commit do
   código no `MTG` **e** commit do `plan.json` no `MTG-ui`, os dois pushados (decisão
   `plano-no-mtg-ui`). Mensagem no padrão do projeto: `Playgroups: <o que a fase fez>`.
2. **Push na `master` publica em produção.** Por isso tudo sobe atrás da chave (abaixo) e nenhuma
   fase pode mudar o comportamento com a chave desligada. Toda fase de API prova isso com o retrato
   (`snapshot-jogo.mjs`).
3. **Prova de comportamento é execução.** Saída de `npm test`, resposta HTTP, linha de banco, texto
   lido da tela, print. Nunca grep no fonte.
4. **Veredito visual é do agente; a fase não para.** Critério `visual:true` e o `C<n>.P` fecham
   dentro da fase: captura o par, compara com a âncora do mockup, escreve o veredito. Divergência
   real → corrige e re-compara, teto de 2 rodadas; esgotado, fecha `met:true` com o resíduo
   declarado na evidência e escalado ao `H.2`. Quem julga o `C<n>.P` é sub-agent de contexto limpo;
   sem ele, auto-veredito declarado como tal, também escalado ao `H.2`. A `evidence` registra os
   arquivos do par, contra qual âncora foi comparado e a frase do veredito.
5. **Uma única parada no meio**, no fim da fase 2 (decisão `parada-unica`): aval dos mockups
   (`C2.G1`) e SQL de preparação aplicado em produção (`C2.G2`). A fase 3 **não pode ser pushada**
   antes do `C2.G2`: as entidades novas fazem as leituras de partida selecionarem
   `matches.playgroup_id`, que quebra se a coluna não existir. Fora essa, só a `inspecao-humana`
   espera a pessoa.
6. **Decisão não prevista é registrada, nunca tomada em silêncio:** local → acrescenta ao
   `decisions` do `plan.json` (`source:"inferred"`); de projeto → também vai ao ledger no `H.5`.
   `decisions` é append-only; `source:"human"` não se reabre sem motivo registrado.
7. **Schema de produção é SQL rodado à mão pelo usuário** (`npm run db:sql`, Neon), antes do
   código que depende dele. `synchronize` fica desligado lá e não alarga `varchar`.

## Decisões travadas

A lista completa, com porquê e alternativas descartadas, é o `decisions` do `plan.json`. As que
moldam a arquitetura:

- **`dado-de-jogo-x-dado-de-cartas`** (projeto, humana) — partida, ranking, estatística e Regras da
  Casa são do playgroup; decks e coleção são da pessoa. O isolamento vale no servidor.
- **`dark-launch-na-master`** (projeto, humana) + **`chave-unica-na-api`** — uma chave só,
  `PLAYGROUPS_ENFORCED`, na API.
- **`cabecalho-x-playgroup-id`** (humana) — playgroup ativo no cabeçalho, conferido a cada chamada.
- **`playgroup-id-anulavel`**, **`vinculo-apagado-ao-sair`**, **`playgroup-error-com-status`**,
  **`partida-por-id-confere-o-proprio-playgroup`** (inferidas).

O ledger do projeto (`MTG-ui/docs/decisions.md`) ainda não existe; nasce no `H.5`.

## Arquitetura alvo

### Banco

| Tabela / coluna | Forma |
|---|---|
| `playgroups` | `id` uuid, `name` varchar(40), `inviteToken` varchar único (aleatório, seguro para URL), `createdAt` |
| `playgroup_members` | `id`, `playgroup_id` → `playgroups` (cascade), `user_id` → `users` (cascade), `role` (`owner` \| `admin` \| `member`), `joinedAt`; único `(playgroup_id, user_id)`; **índice único parcial** em `playgroup_id WHERE role = 'owner'` (RN-003) |
| `matches.playgroup_id` | uuid anulável → `playgroups` `ON DELETE CASCADE` (CA-008.3; `match_players` já cai junto com a partida) |
| `house_rules.playgroup_id` | uuid anulável e único → `playgroups` `ON DELETE CASCADE` |

`uuid-ossp` já está instalada (`db/2026-08-24-colecao.sql`).

### A chave

`PLAYGROUPS_ENFORCED` (variável de ambiente da API, lida na hora do uso, como `getJwtSecret`).

- **Desligada:** a API responde exatamente como hoje. O middleware de playgroup é passagem livre,
  os serviços não filtram, `GET /playgroups` responde `{ enforced: false, playgroups: [] }` e as
  mutações de playgroup são recusadas. `house-rules` lê a linha de menor id.
- **Ligada:** tudo abaixo vale.

O front lê `enforced` no `GET /playgroups` ao abrir. Desligado → nenhum elemento novo, nenhum
cabeçalho.

### API (`MTG/src`)

- **`middlewares/playgroup-middleware.ts`** (novo) — nas rotas de jogo com a chave ligada: lê
  `X-Playgroup-Id`; ausente → o vínculo mais antigo da conta; confere a filiação; põe
  `req.playgroup = { id, role }`. Recusas com `PlaygroupError`: 403 `not-a-member` (alheio e
  inexistente iguais), 409 `no-playgroup`. Nunca 401.
- **Rotas de jogo escopadas:** `/match` (lista, ranking, `user/:id*`, `start`), `/house-rules`,
  `GET /users`, `GET /decks/table`, `POST /decks/player/:userId`. `GET /users/:id` passa a
  responder só para a própria conta ou quem divide playgroup.
- **Rotas de partida por id** (`GET /match/:id`, `PATCH /match/finish/:id`, `PUT /match/:id/table`)
  conferem a filiação no playgroup **da partida**; fora dele respondem como id inexistente.
- **`/playgroups`** (novo, autenticado): listar, criar, detalhe (membros + link), renomear, apagar
  (com o nome), renovar link, mudar papel, remover membro (com `renewInvite`), sair, transferir.
- **`/invites`** (novo): `GET /:token` aberto com limite por IP (só o nome); `POST /:token/accept`
  autenticado e idempotente.
- **Total geral:** uma rota que devolve só `{ wins, total, winRate }` somando os playgroups atuais,
  com as regras do ranking.
- Camadas no padrão do projeto: `routers → controllers → services → models`.

### Front (`MTG-ui/src/app`)

- **`shared/playgroup/playgroup.service.ts`** (novo) — signals `enforced`, `list`, `active`;
  persiste `playgroup-id` no `localStorage`; a chave entra na lista do `SessionService`, que já é
  o dono das chaves da sessão.
- **`interceptors/auth.interceptors.ts`** — no mesmo ponto do Bearer, anexa `X-Playgroup-Id`; trata
  403 `not-a-member` (avisa, recarrega a lista, cai em outro playgroup ou no vazio) sem derrubar a
  sessão.
- **Seletor + nome do ativo** em `shared/sidebar` (desktop) e na folha de `shared/header.component`
  (celular). Troca bloqueada com `matchId` no `localStorage`, como o `stayAtTable` já faz.
- **Estado vazio** nas seis rotas de jogo (`/dashboard`, `/play`, `/matchs`, `/ranking`,
  `/estatisticas`, `/rules`) por guard em `app.routes.ts`.
- **Telas novas sob demanda** (`loadComponent`; o bundle inicial está no teto): `/convite/:token`
  (rota aberta), `/playgroup` (gestão), a folha de criar.
- Estado lido pela view é signal (app zoneless). CSS de tema claro em componente usa
  `:host-context(.light)`.

### Transição (RF-011)

1. **Preparação** — `MTG/db/2026-12-04-playgroups.sql`: só cria tabelas, colunas anuláveis e
   índices. Idempotente. O código atual ignora. Rodado em produção na parada da fase 2.
2. **Virada** — `MTG/scripts/virada-playgroups.mjs --owner-email=<email>`: numa transação, cria a
   Magicria, vincula **todas** as contas (a do e-mail como dona, o resto como membro), atribui todas
   as partidas e a linha de `house_rules`. Recusa-se se o e-mail não existir ou se `playgroups` já
   tiver linha. O dono é indicado por e-mail, nunca por id (premissa da concepção).
3. **Ligar a chave** no Render. Rollback: desligar.

Contas e partidas criadas entre a preparação e a virada entram na Magicria, porque a virada varre
tudo o que existe naquele momento.

`MTG/scripts/snapshot-jogo.mjs` tira o retrato (ranking, partidas, estatísticas e decks recentes por
conta, regras) para o diff antes/depois — é a prova do CA-011.3.

## Mapa RF ↔ âncora do mockup

A **fase 2** criou as páginas em `mockups/` (índice em `mockups/index.html`) e preencheu a coluna de
âncora com os `data-od-id` reais (`C2.2`). Cada estado é um critério próprio. O mockup é posto no
estado pela URL do previewer: `<arquivo>?state=<estado>&theme=dark|light&w=375|1440&bare=1`.

| RF | Superfície | Estados (critério) | Arquivo + âncora |
|---|---|---|---|
| RF-002 | Seletor de playgroup | lista com ativo (`C6.1`), bloqueado por partida (`C6.5`) | `mockups/seletor.html` → `seletor-lista`, `seletor-bloqueado` |
| RF-002 | Nome na navegação | menu lateral 1440px e folha 375px (`C6.2`) | `mockups/seletor.html` → `nav-lateral` (com a pílula `nav-barra` da barra do celular), `nav-folha` |
| RF-009 | Estado vazio | sem playgroup (`C6.6`) | `mockups/vazio.html` → `vazio` (e `vazio-colar-link`, a folha do "Tenho um link") |
| RF-001 | Criar playgroup | formulário (`C7.1`), erro de nome (`C7.2`), sucesso com link (`C7.3`) | `mockups/criar.html` → `criar-form`, `criar-erro`, `criar-sucesso` |
| RF-005 | Página do convite | logado (`C7.4`), deslogado (`C7.5`), inválido (`C7.6`) | `mockups/convite.html` → `convite-logado`, `convite-deslogado`, `convite-invalido` |
| RF-004, RF-006 | Gestão | visão do membro (`C8.1`), dono/admin (`C8.2`), remover com renovar (`C8.3`) | `mockups/gestao.html` → `gestao-membro`, `gestao-dono`, `gestao-remover` |
| RF-007 | Gestão — dono saindo | explicação + transferir (`C8.4`) | `mockups/gestao.html` → `gestao-dono-saindo`, `gestao-dono-unico` |
| RF-008 | Gestão — apagar | confirmação pelo nome (`C8.5`) | `mockups/gestao.html` → `gestao-apagar` |
| RF-010 | Total no perfil | total geral (`C9.1`) | `mockups/perfil.html` → `perfil-total` |
| RF-003 | — | sem tela própria: muda o conteúdo das telas existentes | — |
| RF-011 | — | sem tela: transição de dados | — |

**Protocolo de paridade.** Par em `.claude/plan/playgroups/pr/images/`:
`app-<tela>-<estado>.png` × `mockup-<âncora>-<estado>.png`, mesma largura dos dois lados (375px; e
1440px onde a tela tem layout de desktop) e mesmo estado — o mockup é posto no estado pelo
previewer antes da captura. Cada fase com tela fecha com o seu `C<n>.P`.

## Relevant Files

**API — alterados:** `MTG/src/app.ts`, `MTG/src/data-source.ts`,
`MTG/src/middlewares/auth-middleware.ts` (tipo de `req`), `MTG/src/models/match.ts`,
`MTG/src/models/house-rules.ts`, `MTG/src/services/match-service.ts`,
`MTG/src/services/house-rules-service.ts`, `MTG/src/services/deck-service.ts` (`tableDecks`,
`createDeckFor`), `MTG/src/repositories/user-repository.ts`, os controllers e routers de `match`,
`house-rules`, `user` e `deck`, `MTG/scripts/check-schema.mjs`, `MTG/package.json`,
`MTG/README.md`.

**API — reusados:** `MTG/scripts/run-sql.mjs`, `AuthError` e `authLimiter`
(`MTG/src/services/auth-service.ts`, `MTG/src/app.ts`) como molde do `PlaygroupError` e do limite
da prévia do convite, a semente preguiçosa de `house-rules-service.ts`.

**Front — alterados:** `MTG-ui/src/app/app.routes.ts`,
`MTG-ui/src/app/interceptors/auth.interceptors.ts`,
`MTG-ui/src/app/shared/session/session.service.ts`, `MTG-ui/src/app/shared/sidebar/*`,
`MTG-ui/src/app/shared/header.component/*`, `MTG-ui/src/app/pages/login/login.ts`,
`MTG-ui/src/app/pages/register/register.ts`, `MTG-ui/src/app/pages/set-pin/set-pin.ts`,
`MTG-ui/src/app/pages/profile/*`, `MTG-ui/README.md`.

**Front — reusados:** `NotificationService` (`confirm`, `apiError`, `messageFrom`),
`shared/http/session-expired.ts` como molde de erro já tratado, `hlm-sheet` e `hlm-alert-dialog` de
`MTG-ui/libs/ui`, `shared/nav/nav-items.ts`.

## Suposições

- Render e Vercel publicam sozinhos a cada push na `master`.
- Existe Postgres local com dados de desenvolvimento, de onde sai a cópia para ensaiar a virada.
- Pergunta em aberto 1 da concepção (contas de teste): a virada leva todas as contas; a remoção é
  manual, pelo app, depois (`H.4`).
- O playgroup ativo é lembrado por aparelho. Em aparelho novo abre o playgroup mais antigo da conta.
- Sem limite de playgroups por conta nem de membros por playgroup (premissa da concepção).

## Fora deste plano (declarado)

- **Remover a chave** depois que a virada estabilizar: tarefa posterior.
- **`DELETE /users/:id`** hoje deixa qualquer conta logada apagar qualquer outra. O plano não mexe
  nisso; vale corrigir à parte antes do segundo grupo entrar.
- Tudo o que a concepção lista em "Fora de Escopo".

## Riscos

| Risco | Mitigação |
|---|---|
| Rota de jogo esquecida fora do isolamento | Suíte de isolamento da fase 4 enumera todas as rotas de `/match`, `/house-rules`, `/users`, `/decks/table`; revisão por contexto limpo |
| Fase pushada muda produção com a chave desligada | Retrato idêntico como critério em toda fase de API (`C3.5`, `C4.10`); `C6.8` no front |
| Fase 3 pushada sem o schema em produção | `C2.G2` trava a fase 3 |
| Virada altera números | Ensaio local com diff vazio (`C1.4`, `C9.3`) e retrato antes/depois em produção (`H.4`) |
| Front antigo em cache (PWA) após a virada | Sem cabeçalho, o servidor usa o playgroup mais antigo da conta — a Magicria |
| Bundle inicial no teto | Telas novas sob demanda; `C6.9` mede |
| `synchronize` local × colunas novas | Colunas anuláveis; nenhum `NOT NULL` novo em tabela com dados |

## Pré-condições do projeto

- **`.claude/` rastreada no `MTG-ui`:** sim — `.claude/plan/` não está no `.gitignore`. Falta ignorar
  `.claude/settings.local.json` (a fase 1 acrescenta a linha).
- **Workflow `limpar-plano`:** não se aplica. Ele dispara em merge de PR e este fluxo não tem PR; a
  remoção da pasta é o `H.6`, à mão.
- **`CLAUDE.md`:** nenhum dos dois repos tem. O plano não cria; fica a critério do usuário.

## Global Validation

Ver `globalValidation` no `plan.json`.
