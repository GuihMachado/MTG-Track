# Fase 6 — Painel sem partida e placar por extenso

## Objetivo
Implementar a mudança 2 de `docs/ux/painel-partidas-colecao.md`, só com a chave ligada.

## Passos
1. Calcular "tem partida encerrada" a partir de `stats()`, usando o total de vitórias mais o de derrotas, ou o campo equivalente da resposta.
2. Sem partida encerrada, os cartões Aproveitamento, Sequência e Partidas (este no desktop) mostram:
   - "—" no número;
   - "Termine uma partida para ver" embaixo;
   - medidor vazio.
3. O rótulo "Win rate" passa a "Aproveitamento".
4. No Deck da vez e no cartão Partidas, trocar "NV · ND · N%" pelo placar por extenso, com singular e plural.
5. Com a chave desligada, o painel fica como hoje.

## Arquivos
- `src/app/pages/dashboard/dashboard.html`, `dashboard.ts`

## Critérios
Ver `C6.1`, `C6.2` e `C6.3` no `plan.json`.
