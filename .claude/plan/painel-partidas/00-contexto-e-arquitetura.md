# Painel, Partidas e Coleção — contexto e arquitetura

## Contexto
Este é o último pacote da Fase 4, que trata do que sobrou do backlog. Os pacotes anteriores, Mesa e Entrada, já estão em produção. Guilherme aprovou em 2026-12-09 as cinco mudanças de `docs/ux/painel-partidas-colecao.md`, com rascunhos em `docs/ux/wireframes-painel-partidas-colecao.html`. O pacote mexe na API (`GET /match/user/:userId`, sem SQL) e no front.

**Resultado esperado:**
- Painel, Partidas e Coleção abrem sem baixar nem desenhar o histórico inteiro;
- o Painel de quem está começando não mostra resultado ruim falso;
- os textos dizem o que querem dizer;
- o nome do deck e o comandante aparecem inteiros onde importam.

## Decisões travadas
As decisões desta feature estão no `decisions` do `plan.json`.

- **Humanas, fixas:**
  - `pacote-aprovado`;
  - `mostrar-mais-com-filtros-na-api`;
  - `painel-vazio-com-traco`.
- **Inferidas, podem ser reabertas com motivo:**
  - `api-pagina-e-filtros`;
  - `commander-filtrado-no-node`;
  - `mais-por-um-a-mais`;
  - `chave-painel-partidas`;
  - `invisiveis-e-defeitos-fora-da-chave`;
  - `painel-duas-chamadas`;
  - `grade-por-lotes`;
  - `inicial-por-grafema`.

O ledger fica em `docs/decisions.md`. Estas entradas `active` valem aqui:
- feature de várias fases atrás de chave;
- erro de negócio dos endpoints de partida vem como 400 com `{ message }`;
- partida fechada sem vencedor sai das listas (`closed_at` + `winner_id`);
- uma mesa aberta não impede outra, e o painel só avisa;
- sem contorno quadrado de foco;
- as decisões de 2026-12-09 deste pacote.

**Fork emergente:** uma decisão nova vai para o `decisions` do `plan.json`, com `source: "inferred"` e `scope` = fase. Se valer para features futuras, vai também para `docs/decisions.md`. Nunca decida em silêncio.

## Arquivos relevantes
- **API (`MTG`):**
  - `src/controllers/match-controller.ts`: `historyLimit()` e `getMatchesByUserId`.
  - `src/services/match-service.ts`: `getMatchesByUser(userId, playgroupId, viewerId, limit)`. A busca tem duas etapas: primeiro os ids, ordenados por id decrescente com `limit`; depois as partidas completas, com `describeDecks`.
  - `src/models/match.ts`: `winner`, `isFun` e `closedAt`.
  - `src/models/match-player.ts`: `commander`.
  - `test/historico-limit.test.ts`: o molde do teste, com 53 partidas, playgroup e `X-Playgroup-Id`.
  - `README.md`, linhas 82–84: a documentação do `?limit`.
- **Serviço do front:** `src/app/services/match-service.ts`, em `getMatchesByUser(userId, { limit })`.
- **Chave:** o molde é `src/app/pages/new-match/montar-mesa.flag.ts`. Os environments ficam em `src/environments/`.
- **Painel:**
  - `src/app/pages/dashboard/dashboard.ts`:
    - `getMatchesByUser` sem parâmetro (linha ~277);
    - `allMatches().slice(0, 5)` (linha ~167);
    - `openTables(this.serverMatches(), …)`.
  - `src/app/pages/dashboard/open-tables.ts`, com spec.
  - `src/app/pages/dashboard/dashboard.html`:
    - "Win rate" e `stats()?.winRate ?? 0`;
    - "NV · ND" no Deck da vez e no cartão Partidas do desktop;
    - a Sequência.
- **Partidas:**
  - `src/app/pages/matches/matches.ts`:
    - `filters` (all, wins, losses, fun, open);
    - `commanderFilter` vindo de `?commander`;
    - `byCommander` e `filtered`, feitos no cliente com `deckKey`;
    - `loadMatches` e `onFinished`.
  - `matches.html`.
  - `src/app/shared/deck-stats.ts`: `deckKey()`, a normalização que a API precisa repetir.
- **Linha de partida e Encerrar:** `src/app/shared/match-card/match-card.component.html` e `.css`.
  - A linha tem `commanderName`, `lent` ("de {{ lentBy }}") e `matchTime`.
  - O diálogo `hlm-dialog` tem `hlmBtn variant="outline"` em Cancelar e "Encerrar Partida".
- **Seletor de deck:** `src/app/pages/new-match/deck-select/deck-select.html` e `.css`. Hoje `.name` e `.pips` ficam na mesma linha.
- **Coleção:**
  - `src/app/pages/collection/collection.ts`: `visible` computed.
  - `collection.html`: a lista usa `cdk-virtual-scroll-viewport`; a grade faz `@for` de `visible()` inteiro.
- **Plural:** `src/app/pages/ranking/ranking.html`, linhas 39 e 76 ("{{ totalMatches }} jogos").
- **Iniciais (`charAt(0)`):**
  - `src/app/shared/profile/profile.service.ts`;
  - `pages/profile/profile.ts`;
  - `shared/playgroup/playgroup-choice.ts`;
  - `pages/new-match/new-match.ts`;
  - `pages/new-match/quick-deck-sheet/quick-deck-sheet.ts`;
  - `pages/stats/matchups/matchups.ts`.
  - O de `shared/icons/mtg-icons.ts` e o de `pages/cards/oracle-blocks.ts` não são nomes de pessoa e ficam como estão.
- **Desenho:**
  - `docs/ux/painel-partidas-colecao.md`, com as tabelas **Estados** e **Textos**;
  - as telas `scr-painel-vazio`, `scr-partidas`, `scr-deck` e `scr-encerrar` dos rascunhos.

## Arquitetura alvo
- **API:**
  - O controller lê `limit`, `offset`, `result` e `commander` com validação tolerante: valor inválido é ignorado.
  - Na primeira etapa, o serviço aplica `result` no SQL:
    - `wins`: `winner_id = :userId`;
    - `losses`: `winner_id IS NOT NULL AND winner_id <> :userId`;
    - `fun`: `is_fun`;
    - `open`: `closed_at IS NULL`.
  - Com `commander`, a etapa também seleciona `mp.commander` do assento de `:userId` e filtra no Node com a mesma normalização de `deckKey`. `offset` e `limit` entram depois do filtro, ou no SQL quando não há `commander`.
  - A resposta continua uma lista.
- **Front:**
  - `getMatchesByUser(userId, { limit, offset, result, commander })`.
  - Em Partidas, um estado de páginas: a lista acumulada, `hasMore` e `loadingMore`. A mudança de filtro reinicia esse estado.
  - A lista é a mesma instância enquanto a rota filha `/matchs/:id` está aberta. Confira se o `scrollY` sobrevive no celular, onde a lista é escondida; se não sobreviver, guarde e devolva.
- **Painel:** duas chamadas, `painel-duas-chamadas`. `openTables` recebe as abertas e `recent` recebe as recentes.
- **Coleção:** `gridWindow = signal(60)`. A grade desenha `visible().slice(0, gridWindow())`, e uma sentinela com IntersectionObserver soma 60. Um `effect` volta o valor a 60 quando a busca, o filtro ou a ordem mudam.
- **`firstGrapheme`:** fica em `src/app/shared/` (por exemplo, `initials.ts`), com spec.

## Riscos
- **App instalado com versão velha:** ele chama `/match/user/:id` sem parâmetro e precisa receber a lista inteira, como hoje. O `C2.4` prova isso.
- **Deploy do Render:** o Render já deixou de publicar sozinho. Confira de fora (401, e não 404) e, se não houver prova da versão, deixe o resíduo para Guilherme conferir no painel do Render.
- **Ordem do push:** o front da fase 3 e da fase 4 depende da API da fase 2 publicada. A fase 3 fica fora da chave, então só pode ser pushada depois de o Render publicar a fase 2.
- **Encerramento pendente:** `openTables` e as recentes tiram a partida com encerramento na fila. Por isso o Painel pede 6, e o `C3.2` cobre esse caso.
- **Desktop mestre-detalhe:** em Partidas, a lista e o detalhe aparecem lado a lado. A paginação não pode recarregar a lista quando o detalhe muda.
- **`ng test` trava com `ng serve` rodando.**

## Validação global
Ver `globalValidation` no `plan.json`.
