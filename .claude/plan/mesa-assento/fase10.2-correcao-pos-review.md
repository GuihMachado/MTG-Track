# Fase 10.2 — Correção pós-review (ciclo 2)

## Objetivo
Fechar o achado técnico da segunda revisão de contexto limpo sobre o diff inteiro da feature (MTG-ui `c89882d..e1cd963`, MTG `a09d035..5f4f961`). As correções do ciclo 1 (CR1.1 a CR1.8) foram conferidas e estão corretas. A do CR1.9 ficou incompleta.

## Passos de correção

1. **A variação do assento sobrevive a uma mudança de fora e engana o desfazer** (`life-grid.ts` `undoVariation` ~linha 588, `pushFloat` ~linha 705; `float-deltas.ts` `upsertFloat`).
   - **Hoje (vida e contador):**
     - "Recomeçar", "Voltar ao jogo" e a escolha da mesa do servidor não mexem nas variações abertas.
     - O `undoStillValid` só impede o desfazer no toque.
     - Um toque novo no mesmo modo, dentro dos 6 s, soma na variação velha (`upsertFloat` acha a ativa).
     - Exemplo: −3 (37), Recomeçar (40), −1 → a tela mostra "−4" com 39 de vida. O desfazer depois some sem desfazer o −1 legítimo.
   - **Hoje (dano de comandante):**
     - O `undoVariation` pula a checagem para `cmd:`.
     - O desfazer emite `−amount` relativo sobre um dano que já foi trocado por fora.
     - Exemplo: com a pergunta "qual mesa usar" aberta, +5 de Krenko em Ana (0→5, vida 35). "Usar a salva" traz 8 de Krenko e 30 de vida. Tocar no "+5" grava 3 de dano e 35 de vida, que não existiam em nenhuma das mesas.
     - O mesmo acontece depois de "Voltar ao jogo": o dano sai de 21 para 20, e desfazer um +5 deixa 15 em vez de 16.
   - **Correção:**
     - antes de somar numa variação ativa, se `before + amount` não bate com o valor atual daquele modo, a variação velha sai (`leaving`) e começa outra com o `before` atual;
     - o desfazer de `cmd:` passa pela mesma checagem (`undoStillValid` com o dano daquela origem);
     - outra saída: limpar as variações abertas quando `players` muda por fora do assento.
   - **Spec:** casos novos em `float-deltas.spec.ts` (variação velha não recebe a soma; desfazer de comandante inválido).

## Verificação
- Navegador (`?mesa=nova`), com evidência de runtime em `match-seats`:
  - −3, Recomeçar, −1 → a variação mostra "−1", e desfazer volta a 40;
  - modo comandante: +5, "Voltar ao jogo" ou "Usar a salva", tocar na variação → o dano não fica num valor que nenhuma mesa tinha.
- `ng test` limpo.

## Critérios
Ver `CR2.1` no `plan.json`.
