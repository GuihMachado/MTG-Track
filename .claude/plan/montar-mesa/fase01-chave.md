# Fase 1 — Chave da montagem nova

## Objetivo
Criar a chave `montarMesa`, que separa o painel e a Nova partida novos dos de hoje.

## Passos
1. `montarMesa: boolean` nos dois `environment`: `true` em desenvolvimento e `false` em produção.
2. Criar `src/app/pages/new-match/montar-mesa.flag.ts`, copiando o molde de `pages/match/mesa-assento.flag.ts`:
   - `readMontarMesa` pura;
   - parâmetro `?montar=nova|antiga` gravado em `localStorage["montar-mesa"]`;
   - só no navegador.
3. Spec do leitor.
4. Injetar a chave em `dashboard.ts` e `new-match.ts`, sem mudar o comportamento ainda.
5. Conferir o build de produção com a chave desligada.

## Arquivos
- `src/environments/environment.ts`, `environment.prod.ts`
- `src/app/pages/new-match/montar-mesa.flag.ts` (novo) + spec
- `src/app/pages/dashboard/dashboard.ts`, `src/app/pages/new-match/new-match.ts`

## Critérios
Ver `C1.1`, `C1.2` e `C1.3` no `plan.json`.
