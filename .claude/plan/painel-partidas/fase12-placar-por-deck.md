# Fase 12: placar do Deck da vez pelo deck (H.3.3)

## Objetivo
Guilherme decidiu no H.3, em 2026-12-09, que o placar do Deck da vez conta as partidas **do deck** (`deck_id` do assento) e não as do nome do comandante. Partidas sem vínculo com deck ficam fora do placar. São as anteriores ao "Deck na mesa", de 2026-09, e as de decks apagados. Com isso, o placar do Painel pode não bater com as Estatísticas, que agrupam por comandante.

## Passos
1. **API (MTG), primeiro:**
   - `GET /match/user/:userId/recent-decks` passa a devolver também `deckId`: o `deck_id` do assento da partida mais recente daquele comandante, ou `null`. O agrupamento da lista não muda.
   - `GET /match/user/:userId` aceita `?deck=<uuid>` e filtra as partidas em que o assento de `:userId` usou esse deck. Um uuid inválido é ignorado. A resposta continua uma lista, e `limit`, `offset` e `result` seguem valendo.
   - Testes em `test/`, README, commit e push na master.
2. **Front (MTG-ui), atrás da chave `painelPartidas`:**
   - `RecentDeck.deckId?: string | null` e `MatchHistoryQuery.deck`.
   - Com a chave ligada e `deckId` presente, o Painel pede `?deck=<deckId>`. O placar só conta assentos com `deck.id === deckId`, o que protege contra uma API velha que ignore o parâmetro.
   - Com a chave ligada e `deckId: null` (Deck da vez sem vínculo), não aparece linha de placar.
   - Se a API ainda não devolve o campo (`deckId` ausente), ou com a chave desligada, o Painel continua com `?commander=` e a comparação de hoje.
3. Verificar com dados locais: o mesmo comandante em dois decks de qa0, com partidas encerradas nos dois.

## Critérios
Ver `CP.1` a `CP.4` no `plan.json`.
