# Montar a mesa e voltar a ela (Onda 4): contexto e arquitetura

## Context
Este plano cobre a Onda 4 do [backlog](../../../docs/ux/backlog.md) (#16–19) e os rótulos da Nova partida (#15). O desenho foi aprovado por Guilherme em 2026-12-07:
- fluxo: `docs/ux/journey-montar-mesa.md` (e `.html`);
- estados: `docs/ux/states-montar-mesa.md`;
- textos: `docs/ux/copy-montar-mesa.md`;
- rascunhos clicáveis: `docs/ux/wireframes-montar-mesa.html`.

**Problema:**
- refazer a mesa de sempre custa uns 12 toques;
- a mesa aberta some do painel;
- o assento incompleto não é apontado;
- o playgroup só com o dono é um beco sem saída.

Também há um risco crítico: começar uma partida nova sobrescreve a mesa aberta do celular sem salvá-la, e até 10 minutos de jogo se perdem.

**Resultado esperado:** do painel à mesa repetida em 3 toques; a mesa aberta à vista no topo do painel; o aviso no próprio assento; o convite no lugar do beco; nenhuma mesa perdida ao começar outra.

## Decisões travadas
Espelham `decisions` do `plan.json`. As de `source: "human"` não se reabrem.
- **Mesa aberta só avisa** (Guilherme): começar outra não fecha nem bloqueia a aberta.
- **Repetir a última mesa** (Guilherme): dono no assento 1, com o nome; o cartão repõe jogadores, decks, ordem e vida.
- **Sem faixa na Nova partida** (Guilherme).
- **`?limit` no histórico** (Guilherme): a API ganha o parâmetro; a Nova partida pede uma partida.
- **Salvar a mesa aberta fora da chave** (Guilherme): vale para todos desde a fase 2.
- **Chave `montarMesa`** (inferida): igual à da mesa.
- **Última mesa em qualquer estado** (inferida): a partida mais recente da pessoa no playgroup ativo.

**Forks emergentes:** uma decisão que surgir durante uma fase vai para o `decisions` do `plan.json` (ou para `docs/decisions.md`, se valer para o projeto), com o motivo. Nunca é decidida em silêncio.

## Relevant Files
**Front** (`MTG-ui/src/app/`):
- `pages/dashboard/dashboard.ts`, `.html`: `loadData` (`getMatchesByUser`, `getRecentDecks`, `getUserStats`), a lista de 5 e `pendingRow`.
- `shared/match-card/match-card.component.*`: a linha "Mesa aberta" com o "Voltar" âmbar e `resume()`.
- `shared/match-status.ts`: `isOpen`.
- `pages/matches/match-detail/match-detail.html`: "Voltar para a mesa".
- `pages/new-match/new-match.ts`, `.html`, `deck-select/*`, `seat-sheet.css`: a montagem.
- `shared/deck-choice.ts`: `preselectDeck`.
- `services/deck-service.ts`: `table()`, que devolve `decks` e `lastDeckByUser`.
- `services/match-service.ts`: `getMatchesByUser`, `startMatch`, `saveTable`.
- `pages/match/match.ts`:
  - chaves de localStorage: `matchId`, `match-start`, `match-seats`, `match-starting-life`, `match-snapshot`;
  - `saveTable`;
  - `restartMatch`, o precedente de repetir a mesa.
- `pages/match/table-state.ts`: `toTableState`.
- `pages/match/finish-queue.ts`: `finish-pendente`.
- `pages/match/mesa-assento.flag.ts`: o modelo da chave.
- `shared/playgroup/playgroup.service.ts`: `matchInProgress`, o playgroup ativo.
- `pages/playgroup/manage/manage.ts`: o convite.
- `environments/environment.ts`, `environment.prod.ts`.

**API** (`MTG/src/`):
- `routers/match-router.ts`: `/user/:userId`;
- `controllers/match-controller.ts`: `getMatchesByUserId`;
- `services/match-service.ts`: `getMatchesByUser` (`:98-121`, ordem `id DESC`, sem limite).

**Testes:** `MTG/test/*.test.ts` (com `test/helpers.ts`) e os specs Vitest do front.

## Arquitetura alvo
- **Chave:** `pages/new-match/montar-mesa.flag.ts`, no molde de `mesa-assento.flag.ts`:
  - um `signal` `ligada`;
  - leitura pura `readMontarMesa`, com spec;
  - `?montar=nova|antiga` gravado em `localStorage["montar-mesa"]`;
  - `environment.montarMesa`, `true` em desenvolvimento e `false` em produção.
- **Salvar a mesa aberta** (fora da chave):
  - uma função pura `pendingOpenTable(storage)` devolve `{ matchId, tableState }` quando `match-seats` é do `matchId` e `updatedAt > syncedAt`; senão, `null`. Ela reusa `toTableState`.
  - Em `new-match.ts`, o `start()` faz `saveTable` antes de `startMatch` e só segue no 200.
- **Última mesa:**
  - `MatchService.getMatchesByUser(userId, { limit: 1 })` + `DeckService.table()`;
  - uma função pura `lastTable(match, members, decks, userId)` devolve os assentos `{ userId, deckId, falta? }`, mais `startingLife`.
  - **Ordem dos assentos:** `tableState.seats` e, sem ele, a ordem de `playersConnection` por id.
- **Cartão da mesa aberta:**
  - montado na hora a partir de `match-snapshot` + `match-seats` quando o `matchId` do celular existe;
  - depois conferido com as partidas abertas vindas de `getMatchesByUser` (`isOpen`), sem a partida de `finish-pendente`;
  - "Mais N mesas abertas" conta as outras.
- **Avisos no assento:** um `signal` com as faltas por assento, calculado por uma função pura e mostrado no assento. Uma região viva anuncia. O `notify` com o id `form-validation` sai quando a chave está ligada.
- **API:** `limit` lido no controller (inteiro de 1 a 50; inválido = sem limite; acima de 50 = 50) e aplicado com `take` no `getMatchesByUser`.

## Regras de execução
- **Uma fase só fecha com commit e push**, quando todos os critérios estão `met: true`, com `evidence` do que foi observado de fato, e a fase está `done`. O `plan.json` vai no mesmo commit.
  - **API:** sem SQL nesta feature, então o push da API da fase 3 sai no fim da fase. Confira de fora que o Render publicou (memória: o Render já deixou de publicar sozinho).
- **Veredito visual:**
  - print em `pr/images/`, comparado com a tela dos rascunhos;
  - veredito escrito, de preferência por sub-agent de contexto limpo;
  - no máximo 2 rodadas de correção;
  - o resto vai para o `H.2`;
  - nenhuma fase para esperando Guilherme.
- **Testes:** `ng test` trava com `ng serve` rodando. Pare o preview antes e redirecione a saída para um arquivo. Na API, `npm test`.
- **QA local:**
  - usuários `qa0..4@local.test`, com login por JWT assinado com o `JWT_SECRET` do `.env` da API, nunca PIN;
  - API em `:3000` (`mtg-api`) e front em `:4300` (`mtg-ui-ds`), pelo `.claude/launch.json` da pasta-mãe.
- **Não commitar** `MTG/qa-fase1.ts`.

## Riscos
- **Salvar a mesa aberta pode bloquear quem só quer começar.** Se o `PUT` falhar por um motivo permanente (partida já fechada no servidor), a pessoa fica presa. Mitigação: 400 de "partida encerrada" conta como sucesso e limpa as chaves da mesa antiga.
- **Ordem dos assentos sem `tableState`.** Uma partida que nunca foi salva não tem ordem gravada. Mitigação: usar a ordem dos ids dos jogadores, que é a de criação.
- **O cartão instantâneo pode mostrar uma mesa já encerrada.** Mitigação: a conferência com a API apaga as chaves e mostra o aviso (C4.4).
- **Layout-shift.** Cartões que chegam depois empurram a tela (backlog #26). Mitigação: os critérios C4.2 e C5.6 medem com `PerformanceObserver`.

## Global Validation
Ver `globalValidation` no `plan.json`.

## Pré-condições do descarte do plano
- **Pasta do plano:** `.claude/plan/` é rastreada no git do MTG-ui.
- **Remoção à mão:** não há Action de limpeza. A pasta é removida no `H.6`, depois da virada, e fica recuperável por `git log --diff-filter=D -- .claude/plan/montar-mesa`.
