# Fase 4 — Partidas com Mostrar mais

## Objetivo
Implementar a mudança 1 (Partidas) de `docs/ux/painel-partidas-colecao.md`, com a chave ligada.

## Passos
1. **Estado de páginas em `matches.ts`:** `items`, `hasMore`, `loadingMore` e o filtro atual.
   - A primeira página pede `limit=21&offset=0`, com `result` e `commander` quando existirem. Mostra 20 e marca `hasMore` se vierem 21.
   - "Mostrar mais" pede `offset` = número de partidas já mostradas.
2. **Filtros:** cada chip vira `result` (Todas não manda nada). O `?commander` da rota vai como `commander` usando `deckKey`.
   - Trocar o chip ou o comandante zera as páginas.
   - O `commanderLabel` sai das partidas carregadas, como hoje.
3. **Fim da lista**, com os textos da tabela **Textos**:
   - "Mostrar mais";
   - "Carregando…", com o botão desabilitado;
   - "Essas são todas as partidas.".
   - Se a página falhar, o botão volta e aparece o aviso de hoje.
4. **Voltar do detalhe:** conferir no celular e no desktop que páginas e posição se mantêm. Se a posição se perder no celular, guardar e devolver o `scrollY`.
5. **`onFinished`:** recarregar a primeira página e o placar.
6. **Chave desligada:** o caminho de hoje fica intacto, com a lista inteira e os filtros no cliente.

## Arquivos
- `src/app/pages/matches/matches.ts`, `matches.html`, `matches.css`

## Critérios
Ver `C4.1` a `C4.5` no `plan.json`.
