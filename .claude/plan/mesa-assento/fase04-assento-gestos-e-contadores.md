# Fase 4 — Assento: gestos, vida e contadores

## Objetivo
Com a chave ligada, o assento passa a ter:
- os gestos por eixo;
- toque e deslize sem conflito;
- segurar ±5;
- a variação longa e desfazível;
- a volta automática para vida;
- o novo arranjo: arte no fundo, contadores abaixo da vida, sem indicadores.

## Passos
1. **Máquina de gesto pura** `life-grid/seat-gesture.ts`, com spec. Esta é a parte de cuidado redobrado.
   - **Entradas:** orientação do assento, eventos de ponteiro com posição e tempo, e o modo atual.
   - **Saídas:** `toque-menos`, `toque-mais`, `segurar-passo(±)`, `modo-contador(±1)`, `modo-comandante(±1)` ou nada.
   - **Regras:**
     - folga de toque de 10 px;
     - limiar de deslize de 36 px no eixo dominante;
     - movimento entre os dois cancela o toque sem trocar o modo;
     - o toque sai ao soltar, nunca ao encostar;
     - segurar arma aos 450 ms só dentro da folga e repete a cada 600 ms;
     - mover além da folga durante o segurar para os passos e não troca o modo.
   - Reusar `swipeTowardPlayer` para o eixo do jogador. O eixo lateral é o perpendicular, com sinal pelo lado de quem está sentado.
   - Cobrir as sequências de `C4.9` e `C4.10` nas quatro orientações.
2. **`life-grid.ts` com a chave ligada:**
   - estado de ponteiro por `pointerId`;
   - a máquina decide;
   - `touch-action: none` no assento;
   - o deslize só conta se começar dentro do assento.
   - Com a chave desligada, o `onPointerUp` de hoje continua.
3. **Ciclo de comandantes de origem:** função pura com os outros assentos na ordem da mesa, sem os fora. A vida entra no ciclo.
4. **Volta para vida:** um temporizador de 8 s por assento em modo diferente de vida. Todo toque no assento reinicia.
5. **Segurar:** passos de ±5 e `navigator.vibrate(10)` onde existir. Vida e contador não descem abaixo de 0.
6. **`float-deltas.ts`:**
   - janela de 6000 ms com a chave ligada;
   - a variação guarda o valor anterior ao total;
   - um toque nela desfaz e mostra "desfeito" por 2 s.
7. **`life-grid.html`/`.css` com a chave ligada:**
   - arte do comandante como fundo, com uma camada que garanta a leitura;
   - nome do comandante e do jogador;
   - vida e variação;
   - contadores acima de zero abaixo da vida;
   - nada de setas ou nomes de outros comandantes ou contadores.
   - **Modo de contador:** título e ícone grandes e borda.
   - **Mesa de 5 e 6:** sem o nome do jogador.
   - **Tema claro:** `:host-context(.light)`.
8. **Acessibilidade:**
   - ações do assento ("Mostrar veneno de …", "Dano de … em …");
   - região viva com os anúncios do copy deck.
9. **Verificação:**
   - toque emulado no navegador (`C4.11`): `PointerEvent` com `pointerType: "touch"` pelo `javascript_tool`, em sequência e com dois ponteiros simultâneos;
   - prints comparados às telas dos rascunhos, com veredito escrito.

## Arquivos
- `src/app/pages/match/life-grid/seat-gesture.ts` (novo) + spec
- `life-grid/life-grid.ts`, `.html`, `.css`, `life-grid/seat-counters.ts`, `life-grid/float-deltas.ts` (+ specs)
- `life-grid/grid-layout.ts`, só se as zonas precisarem expor o lado

## Critérios
Ver `C4.1` a `C4.11` no `plan.json`.
