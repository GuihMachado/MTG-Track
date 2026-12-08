# Fase 8 — Revisão por contexto novo (loop review→correção)

## Objetivo
Revisar o diff da feature com olhos que não o escreveram.

## Passos
1. Abrir um sub-agent de contexto limpo. Ele recebe só o diff dos commits do plano no MTG-ui.
2. Dentro dele, rodar `pr-review-guiado --as-phase`.
3. Cada achado técnico vira `fase08.M-correcao-pos-review.md`:
   - é executado com evidência de runtime;
   - é re-revisado por um sub-agent novo;
   - o teto é de 2 ciclos.
4. Achado de negócio ou de UX vai ao `H.3`.

## Critérios
Ver `R.1` no `plan.json`.
