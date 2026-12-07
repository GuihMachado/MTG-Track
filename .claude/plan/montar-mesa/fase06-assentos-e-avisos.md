# Fase 6 — Nova partida: vida à vista, rótulos e avisos no assento

## Objetivo
Com a chave ligada, cada assento diz o que falta no próprio lugar, e cada controle diz a qual assento pertence.

## Passos
1. **Vida inicial:** 20, 30, 40 e 50 como grupo de rádio (`role="radiogroup"`, rótulo "Vida inicial"), no lugar do ciclo.
2. **Função pura `seatIssues(seats, members, decks)`**, com spec. Ela devolve, por assento: "Falta escolher o jogador", "Falta escolher o deck", "Ana já está no assento 1", jogador que saiu e deck que não existe mais.
3. **Começar com falta:**
   - marca todos os assentos com falta;
   - rola até o primeiro e põe o foco nele;
   - a região viva anuncia "Faltam N assentos. Assento 3: falta escolher o deck.";
   - a marca some quando o assento fica completo;
   - o botão só desabilita com menos de 2 assentos.
4. **Rótulos:**
   - grupo "Assento N";
   - "Jogador do assento N: …" e "Deck do assento N: …, de …";
   - "Remover Ana do assento N".
   - As ações de emprestar e criar deck saem de dentro do `listbox`.
5. **Mesa cheia:** com 6 assentos, Adicionar jogador some e o subtítulo explica.
6. Com a chave ligada, os toasts `form-validation` saem.

## Arquivos
- `src/app/pages/new-match/new-match.ts`, `.html`, `.css`
- `src/app/pages/new-match/seat-issues.ts` (novo) + spec
- `src/app/pages/new-match/deck-select/*`

## Critérios
Ver `C6.1` a `C6.5` no `plan.json`.
