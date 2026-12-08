# Fase 8 — Inspeção humana e virada

## Objetivo
Guilherme confere e liga o pacote em produção.

## Passos
1. **`H.1` — prints contra os rascunhos** (`docs/ux/wireframes-mesa-leitura.html`). Montar `pr/h1-rollup.md` com, para cada item, o print, a tela e o veredito do agente:
   - `C2.2`: Cor na ordem dos lugares, com 4 e com 6 assentos;
   - `C2.4`: rosca com Gestos;
   - `C3.1`: painel "Gestos da mesa";
   - `C4.2`: nome longo;
   - `C4.3`: mesa de 6 com 1240 e −12;
   - `C4.4`: selos com "+N";
   - `C5.3`: anel de foco pelo teclado em tela de toque.
2. **`H.2`:** resíduos.
3. **`H.3`:** decisões de negócio levantadas na revisão.
4. **`H.4` — virada.** Não há SQL nem API.
   - `mesaLeitura: true` em `environment.prod.ts`, commit e push;
   - conferir o bundle da Vercel;
   - Guilherme abre a rosca no celular e vê Gestos.
5. **`H.5`:** promover `anel-por-modalidade` ao `docs/decisions.md`.
6. **`H.6`:** remover `.claude/plan/mesa-leitura/` num commit `Chore:`.

## Critérios
Ver `H.1` a `H.6` no `plan.json`.
