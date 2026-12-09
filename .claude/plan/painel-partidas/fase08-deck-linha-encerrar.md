# Fase 8 — Seletor de deck, linha de partida e Encerrar partida

## Objetivo
Mudanças 4 e 5 de `docs/ux/painel-partidas-colecao.md`, só com a chave ligada.

## Passos
1. **Seletor de deck**, no botão fechado e nas opções da lista:
   - na primeira linha, só o nome, que pode quebrar ou cortar sozinho;
   - na segunda linha, `.pips` junto com o comandante ou com "de {dono}".
2. **Linha de partida:**
   - ordem: comandante (pode cortar), duração (`shrink-0`) e "de {dono}" (corta primeiro, com `min-width: 0` e uma prioridade de encolhimento maior);
   - sem empréstimo, a linha fica como hoje.
3. **Diálogo de encerrar em `match-card`:**
   - confirmar diz "Encerrar partida" e usa a variante principal (pílula escura);
   - Cancelar usa a variante discreta;
   - durante o envio, o texto é "Encerrando…" (reticência única).
4. **Chave desligada:** tudo continua como hoje.

## Arquivos
- `src/app/pages/new-match/deck-select/deck-select.html`, `.css`
- `src/app/shared/match-card/match-card.component.html`, `.css`, `.ts`

## Critérios
Ver `C8.1` a `C8.4` no `plan.json`.
