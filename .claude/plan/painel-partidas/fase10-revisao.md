# Fase 10 — Revisão por contexto novo (loop review→correção)

## Objetivo
Revisar o diff da feature com olhos que não o escreveram.

## Passos
1. Abrir um sub-agent de contexto limpo, que recebe só o diff dos commits do plano no MTG-ui e no MTG.
2. Dentro dele, rodar `pr-review-guiado --as-phase`.
3. Cada achado técnico vira `fase10.M-correcao-pos-review.md`, executado com evidência de runtime e re-revisado por um sub-agent novo. O limite é de 2 ciclos.
4. Achado de negócio ou de UX vai para o `H.3`.

## Critérios
Ver `R.1` no `plan.json`.
