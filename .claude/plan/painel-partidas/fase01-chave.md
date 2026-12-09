# Fase 1 — Chave painelPartidas

## Objetivo
Criar a chave `painelPartidas` para as mudanças visíveis do pacote.

## Passos
1. Adicionar `painelPartidas: boolean` nos dois `environment`: `true` em desenvolvimento e `false` em produção.
2. Criar `src/app/shared/painel-partidas.flag.ts` copiando o molde de `pages/new-match/montar-mesa.flag.ts`:
   - função `readPainelPartidas` pura;
   - parâmetro `?painel=nova|antiga`, gravado em `localStorage["painel-partidas"]`;
   - só roda no navegador.
3. Escrever o spec do leitor.
4. Conferir o build de produção com a chave desligada.

## Arquivos
- `src/environments/environment.ts`, `environment.prod.ts`
- `src/app/shared/painel-partidas.flag.ts` (novo) + spec

## Critérios
Ver `C1.1`, `C1.2` e `C1.3` no `plan.json`.
