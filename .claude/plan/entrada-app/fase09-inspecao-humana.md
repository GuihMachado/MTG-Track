# Fase 9 — Inspeção humana e virada

## Objetivo
Guilherme confere o pacote e liga em produção.

## Passos
1. **`H.1`: prints contra os rascunhos** (`docs/ux/wireframes-entrada-app.html`), em 375x812.
   - Montar `pr/h1-rollup.md` com o print, a tela e o veredito do agente.
   - Itens:
     - `C4.1`: PIN recusado;
     - `C4.3`: Criar conta com erro;
     - `C5.1`: assinatura e exemplo do nome;
     - `C6.1`: botão apertado.
2. **`H.2` e `H.3`:**
   - `H.2`: resíduos;
   - `H.3`: decisões de negócio levantadas na revisão.
3. **`H.4`: virada.** Não há SQL nem API.
   - Pôr `entradaApp: true` em `environment.prod.ts`, fazer commit e push.
   - Conferir o bundle da Vercel.
   - Guilherme erra o PIN no celular e vê a linha.
4. **`H.5`:** conferir no `docs/decisions.md` as decisões deste pacote, já registradas.
5. **`H.6`:** remover `.claude/plan/entrada-app/` num commit `Chore:`.

## Critérios
Ver `H.1` a `H.6` no `plan.json`.
