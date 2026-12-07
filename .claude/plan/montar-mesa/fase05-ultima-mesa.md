# Fase 5 — Nova partida: dono no assento 1 e a última mesa

## Objetivo
Com a chave ligada, a Nova partida abre com o dono no assento 1 e repete a última mesa num toque.

## Passos
1. **Função pura `lastTable(match, members, decks, userId)`** em `pages/new-match/last-table.ts`, com spec. Ela devolve os assentos (`userId`, `deckId`, `falta`) e `startingLife`:
   - **ordem:** `tableState.seats` ou, sem ele, a ordem dos ids dos jogadores;
   - **vida:** `startingLife` ou 40;
   - **jogador fora do playgroup:** assento vazio com `falta` "saiu";
   - **deck ausente em `decks`:** `falta` "deck";
   - **4Fun:** não repete.
2. **Carregamento junto, num esqueleto só:**
   - `getUsers()`;
   - `DeckService.table()`;
   - `getMatchesByUser(userId, { limit: 1 })`.
3. **Assento 1:** o dono, com o nome e `preselectDeck`. O assento 2 vem vazio.
4. **Cartão "Mesma mesa da última vez":**
   - comandante · jogador por linha e "N de vida";
   - o toque repõe tudo, rola até Começar partida e anuncia "Mesa repetida. N assentos prontos.";
   - o cartão some depois de usado;
   - se os assentos já tinham sido mexidos, aviso com Desfazer por 6 s, que restaura a cópia anterior.
5. **Verificação:**
   - dados QA (partida de 4 com vida 30, deck emprestado, um jogador removido, um deck apagado);
   - prints contra os rascunhos (Nova partida, Mesma mesa repetida, Última mesa com quem saiu);
   - contagem de toques.

## Arquivos
- `src/app/pages/new-match/last-table.ts` (novo) + spec
- `src/app/pages/new-match/new-match.ts`, `.html`, `.css`
- `src/app/shared/deck-choice.ts` (reuso)

## Critérios
Ver `C5.1` a `C5.7` no `plan.json`.
