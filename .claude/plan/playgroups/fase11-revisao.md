# Fase 11 — Revisão por contexto novo (loop review→correção)

Repos: `MTG` e `MTG-ui`.

## Objetivo

Revisar o diff inteiro da feature com olhos sem o viés de quem implementou, e corrigir o que for
técnico, até não sobrar achado técnico aberto.

## Passos

1. **Contexto limpo é obrigatório.** A revisão roda num sub-agent de contexto zerado (ferramenta
   Agent), nunca no agente que implementou. Ele recebe só o diff: em cada repo, do commit anterior à
   fase 1 até o `HEAD` da `master` (`git diff <base>..HEAD`), mais o `00-concepcao.md` como
   referência do que deveria ter sido construído.
2. Dentro do sub-agent, invocar `pr-review-guiado --as-phase` (vertente A, não-interativa) sobre os
   dois diffs. Pedir atenção especial a: rota de jogo fora do isolamento; resposta que distinga
   playgroup alheio de inexistente; ação administrativa sem reconferir o papel dentro da transação;
   qualquer mudança de comportamento com a chave desligada.
3. Achado **técnico** → a vertente A cria `fase11.M-correcao-pos-review.md` (`M` = 1, 2), entre esta
   fase e a `inspecao-humana`. Executar a correção com evidência de execução, commit + push, e
   **re-revisar com um sub-agent novo**.
4. Teto de **2 ciclos**. O que sobrar vira item `needsHuman` na `inspecao-humana`.
5. Achado de **negócio/UX** nunca é corrigido automaticamente: vai para o `H.3`.

A implementação só é dada por concluída depois de este loop rodar ao menos uma vez.

## Arquivos criados/alterados

- `MTG-ui/.claude/plan/playgroups/fase11.M-correcao-pos-review.md` (dinâmicos, só se houver achado)

## Critérios de aceite

Ver `R.1` no `plan.json`.
