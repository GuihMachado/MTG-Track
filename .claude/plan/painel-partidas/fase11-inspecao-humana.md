# Fase 11 — Inspeção humana e virada

## Objetivo
Guilherme confere o pacote e liga em produção.

## Passos
1. **`H.1` — prints contra os rascunhos** (`docs/ux/wireframes-painel-partidas-colecao.html`), em 375x812.
   - Montar `pr/h1-rollup.md` com, para cada print, a tela correspondente e o veredito do agente:
     - `C4.1`: Partidas com Mostrar mais;
     - `C6.1`: Painel vazio;
     - `C8.1`: seletor de deck;
     - `C8.3`: Encerrar partida.
2. **`H.2`:** resíduos.
3. **`H.3`:** decisões de negócio levantadas na revisão.
4. **`H.4` — virada:**
   - `painelPartidas: true` em `environment.prod.ts`, commit e push;
   - conferir o bundle da Vercel;
   - Guilherme toca em Mostrar mais no celular.
   - Não há SQL. A API já subiu na fase 2.
5. **`H.5`:** conferir no ledger as decisões deste pacote.
6. **`H.6`:** remover `.claude/plan/painel-partidas/` num commit `Chore:`.

## Critérios
Ver `H.1` a `H.6` no `plan.json`.
