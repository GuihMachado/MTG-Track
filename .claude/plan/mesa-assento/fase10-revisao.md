# Fase 10 — Revisão por contexto novo (loop review→correção)

## Objetivo
Revisar o diff da feature com olhos que não o escreveram, até não sobrar achado técnico.

## Passos
1. **Abrir um sub-agent de contexto limpo**, nunca o agente que implementou. Ele recebe só os diffs da feature nos dois repos: `git log`/`git diff` dos commits do plano em MTG-ui e MTG.
2. **Revisar:** dentro dele, `pr-review-guiado --as-phase` sobre esses diffs.
3. **Achado técnico:**
   - a vertente A cria `fase10.M-correcao-pos-review.md` (`M` = 1, 2);
   - executar a correção com evidência de runtime;
   - re-revisar com um sub-agent novo.
4. **Teto de 2 ciclos:** o resíduo vira `needsHuman` na inspeção. Achado de negócio ou UX vai sempre ao `H.3`.
5. **Fechamento:** a feature só é `done` depois de pelo menos um ciclo sem achado técnico aberto.

## Critérios
Ver `R.1` no `plan.json`.
