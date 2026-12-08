# Fase 1 — Chave entradaApp

## Objetivo
Criar a chave `entradaApp`. Ela liga as mudanças visíveis do pacote.

## Passos
1. Criar `entradaApp: boolean` nos dois `environment`: `true` em desenvolvimento e `false` em produção.
2. Criar `src/app/shared/entrada-app.flag.ts` a partir do molde de `pages/new-match/montar-mesa.flag.ts`. Ele precisa:
   - ter `readEntradaApp` como função pura;
   - ler `?entrada=nova|antiga` e gravar o valor em `localStorage["entrada-app"]`;
   - rodar só no navegador.
3. Escrever o spec do leitor.
4. Em `app.ts`, com a chave ligada, pôr a classe `entrada-nova` no `<html>` (pelo `DOCUMENT`, só no navegador).
5. Conferir o build de produção com a chave desligada.

## Arquivos
- `src/environments/environment.ts`, `environment.prod.ts`
- `src/app/shared/entrada-app.flag.ts` (novo) + spec
- `src/app/app.ts`

## Critérios
Ver `C1.1`, `C1.2` e `C1.3` no `plan.json`.
