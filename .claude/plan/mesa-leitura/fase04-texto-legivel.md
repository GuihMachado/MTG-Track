# Fase 4 — Texto legível na mesa

## Objetivo
Mudança 2 de `docs/ux/mesa-leitura.md`, só sob `.leitura`:
- piso de 12px;
- nomes cortados pela largura;
- numeral que encolhe;
- selos em 2 linhas com "+N".

## Passos
1. **Script de medição:** escreva primeiro o script do `C4.1` e rode-o com a chave desligada. A lista de hoje serve de comparação.
2. **Piso de 12px:**
   - `table-hub.css`: o `.caps` vai de 7px para 12px. Ajuste o `.turn` e o tamanho da moeda para os dois caberem.
   - `radial-menu.css`: `.sub` e `.caps` vão para 12px.
   - `seat-nova.css`: em `.nv.dense`, o `.nv-sub` e o `max(11px, …)` vão para 12px.
   - Tudo isso sob `:host(.leitura)` ou sob uma classe equivalente.
3. **Nomes pela largura:**
   - Em `layout()` de `radial-menu.ts`, com a chave ligada, corte o rótulo pela largura disponível na fatia. No navegador, meça com `getComputedTextLength()`; no SSR, use `cut()` como reserva.
   - Valor do centro em "Quem começa": até 2 `tspan`, com reticências na segunda.
   - `roll('first')` continua devolvendo o nome inteiro.
4. **Numeral:** com 4 caracteres ou mais, ou com sinal negativo, o `.nv-num` ganha um fator menor sobre `--nv-num`. Meça com 1240 e −12 na mesa de 6.
5. **Selos:**
   - `.nv-badges` quebra em até 2 linhas.
   - O corte e o "+N" vêm de um computed de vista no `life-grid.ts`, sem mudar `buildBadges` para a mesa antiga.
   - O "+N" tem o mesmo estilo de `.nv-badge`.
6. Rodar o script de novo, com a chave ligada (`C4.1`) e desligada (`C4.5`).
7. `npm run build`: sem aviso de orçamento novo.

## Arquivos
- `src/app/pages/match/life-grid/table-hub/table-hub.css`
- `src/app/pages/match/radial-menu/radial-menu.css`, `radial-menu.ts` e `radial-menu.html`
- `src/app/pages/match/life-grid/seat-nova.css`, `life-grid.ts` e `life-grid.html`

## Critérios
Ver `C4.1` a `C4.5` no `plan.json`.
