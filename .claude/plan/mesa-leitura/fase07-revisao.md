# Fase 7 — Revisão por contexto novo (loop review→correção)

## Objetivo
Revisar o diff da feature com olhos que não o escreveram.

## Passos
1. Abrir um sub-agent de contexto limpo. Ele recebe só o diff dos commits do plano no MTG-ui.
2. Rodar `pr-review-guiado --as-phase` dentro dele.
3. Cada achado técnico vira `fase07.M-correcao-pos-review.md`:
   - executada com evidência de runtime;
   - re-revisada por um sub-agent novo;
   - teto de 2 ciclos.
4. Achado de negócio ou de UX vai ao `H.3`.

## Critérios
Ver `R.1` no `plan.json`.
