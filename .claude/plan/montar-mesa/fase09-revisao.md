# Fase 9 — Revisão por contexto novo (loop review→correção)

## Objetivo
Revisar o diff da feature com olhos que não o escreveram.

## Passos
1. Abrir um sub-agent de contexto limpo, que recebe só os diffs dos commits do plano no MTG-ui e no MTG.
2. Dentro dele, `pr-review-guiado --as-phase`.
3. Achado técnico vira `fase9.M-correcao-pos-review.md`, executada com evidência de runtime e re-revisada por um sub-agent novo. O teto é de 2 ciclos.
4. Achado de negócio ou UX vai ao `H.3`.

## Critérios
Ver `R.1` no `plan.json`.
