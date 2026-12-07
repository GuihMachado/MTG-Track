# Fase 11.1 — Correção pós-inspeção

Respostas de Guilherme à inspeção humana (2026-12-07), aplicadas num branch com PR (decisão `pr-para-conferir-prints`).

| Origem | Resposta de Guilherme | Critério |
|---|---|---|
| C3.2 (H.2) | Partida fechada sem vencedor deve ser descartada, não deve aparecer nenhum card | CI.1 |
| C4.5/C4.6 (H.2) | Use somente o primeiro nome do commander | CI.2 |
| C5.2 (H.2) | Perfeito, esse é o comportamento esperado | — |
| C6.1 (H.2) | Sim | — |
| H.3 vida em 0 | Deve valer negativo para a vida, mas o dano de comandante não tem como ser negativo | CI.3 |
| H.3 Recomeçar | Deve finalizar a partida atual e iniciar uma nova com os mesmos jogadores e decks | CI.4 |
| H.3 logout com fila | Sobreviver | CI.5 |

## O que muda

- **CI.1** — API: `getAllMatches` e `getMatchesByUser` deixam de fora a partida com `closed_at` e sem vencedor (`isListed`); o `GET /match/:id` segue respondendo. Front: copy de "Fechar sem vencedor", sucesso e fila falam em descartar; o painel não mostra a linha "Enviando" de uma partida sem vencedor.
- **CI.2** — `firstCommanderName` em `commander-damage.ts`; o assento da mesa de 5 e 6 (`heading`) e o título do modo de dano de comandante usam só o primeiro nome.
- **CI.3** — no toque da mesa nova a vida não passa mais por `flooredDelta`; o motivo de fora mostra "Vida −N".
- **CI.4** — `restartMatch` em `match.ts`: fecha a partida sem vencedor, abre outra com os mesmos `userId`/`deckId` (do retrato da partida), guarda a mesa na nova com ordem e cores, relógio do zero. Sem rede, nada muda.
- **CI.5** — a fila já sobrevivia ao logout (`clear()` não apaga `finish-pendente`); a confirmação de saída agora avisa que o resultado fica guardado.

## Fora daqui

- Com a vida em 0 o assento fica fora e os toques param; a vida negativa vem do passo de 5 ao segurar e do dano de comandante. Se Guilherme quiser seguir tocando abaixo de 0 com o assento fora, é outra decisão.
