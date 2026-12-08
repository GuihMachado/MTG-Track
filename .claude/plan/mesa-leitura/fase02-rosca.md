# Fase 2 — Rosca: Cor na ordem dos lugares, Salvar e a fatia Gestos

## Objetivo
Pôr na rosca, com a chave ligada, as mudanças 1, 5 (só a fatia) e 6 de `docs/ux/mesa-leitura.md`.

## Passos
1. `seatClockOrder(count)` em `life-grid/grid-layout.ts`, pura, com spec de 2 a 6 assentos.
   - Antes de fechar, confira a direção na mesa renderizada na horizontal: a posição de cada `.seat` por `getBoundingClientRect`, em volta do centro.
   - A hipótese da decisão `ordem-pelo-grid` pode estar invertida. Se estiver, corrija a função e registre.
2. Vista `colors` da rosca, com a chave ligada: ordenar `seats()` por `seatClockOrder`.
   - `menuSeats` em `match.ts` segue a ordem de `players()`.
   - A primeira fatia é o assento 1.
3. `saveSubNova()`: "a cada 10 min" quando ainda não há `savedAt`, só com a chave ligada.
   - O `aria` da fatia segue o de hoje.
4. Ícone `gestures` em `shared/icons/mtg-icons.ts`.
5. Fatia `gestures`, com o rótulo "Gestos" e o apoio "como usar", entre `dice` e `save` em `novaRootSlices()`, só com a chave ligada.
   - `TableCommand` ganha `{ kind: 'gestures' }`.
   - Em `match.ts`, `onCommand` só fecha a rosca por enquanto. O painel é da fase 3.
6. Medir se rótulos e apoios cabem nas sete fatias: `getBBox` do `.label` contra o `path`.
   - Se não couber, ajuste a posição e o tamanho do ícone em `layout()`, nunca o texto.

## Arquivos
- `src/app/pages/match/life-grid/grid-layout.ts` + spec
- `src/app/pages/match/radial-menu/radial-menu.ts` (e `radial-geometry.ts`, se a posição do rótulo mudar)
- `src/app/shared/icons/mtg-icons.ts`
- `src/app/pages/match/match.ts`

## Critérios
Ver `C2.1` a `C2.5` no `plan.json`.
