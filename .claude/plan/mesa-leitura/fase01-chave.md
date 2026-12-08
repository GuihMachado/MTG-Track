# Fase 1 — Chave mesaLeitura

## Objetivo
Criar a chave `mesaLeitura`, que separa a mesa deste pacote da mesa de hoje.

## Passos
1. `mesaLeitura: boolean` nos dois `environment`: `true` em desenvolvimento, `false` em produção.
2. Criar `src/app/pages/match/mesa-leitura.flag.ts` copiando o molde de `mesa-assento.flag.ts`:
   - `readMesaLeitura` pura;
   - `?leitura=nova|antiga` gravado em `localStorage["mesa-leitura"]`;
   - só no navegador.
3. Spec do leitor.
4. Injetar a chave em `match.ts`, `radial-menu.ts`, `life-grid.ts` e `table-hub.ts`. Com a chave ligada, pôr a classe `.leitura` no host de cada um, sem mudar o comportamento ainda.
5. Conferir o build de produção com a chave desligada.

## Arquivos
- `src/environments/environment.ts` e `environment.prod.ts`
- `src/app/pages/match/mesa-leitura.flag.ts` (novo) + spec
- `src/app/pages/match/match.ts`, `radial-menu/radial-menu.ts`, `life-grid/life-grid.ts` e `life-grid/table-hub/table-hub.ts`

## Critérios
Ver `C1.1`, `C1.2` e `C1.3` no `plan.json`.
