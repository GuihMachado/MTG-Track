# Fase 10 — Inspeção humana e virada

## Objetivo
Guilherme confere e liga a montagem nova em produção.

## Passos
1. **`H.1` — prints contra os rascunhos** (`docs/ux/wireframes-montar-mesa.html`). Cada item com o print, a tela e o veredito do agente:
   - print de `C4.1` (fase 4 — painel com mesa aberta): cartão no topo, comandantes e Voltar à mesa;
   - print de `C4.3` (fase 4 — mais de uma mesa aberta): "Mais N mesas abertas";
   - print de `C5.1` (fase 5 — Nova partida): o nome do dono no assento 1 e o cartão da última mesa;
   - print de `C5.2` (fase 5 — mesa repetida): 4 assentos prontos;
   - print de `C5.4` (fase 5 — última mesa com quem saiu): os assentos marcados com o motivo;
   - print de `C6.1` (fase 6 — vida inicial): os quatro valores à vista;
   - print de `C6.2` (fase 6 — assento incompleto): a marca e a linha no assento;
   - print de `C7.1` (fase 7 — playgroup só com você): o convite;
   - print de `C7.2` (fase 7 — sem rede ao abrir).
2. **`H.2`:** resíduos; **`H.3`:** decisões de negócio da revisão.
3. **`H.4` — virada:**
   - `montarMesa: true` em `environment.prod.ts`, commit e push;
   - conferir o bundle da Vercel;
   - Guilherme repete uma mesa em produção.
   - Não há SQL nem API nova nesta virada: a API do `?limit` já subiu na fase 3.
4. **`H.5`:** conferir no `docs/decisions.md` a decisão de projeto `mesa-aberta-so-avisa`, já registrada.
5. **`H.6`:** remover `.claude/plan/montar-mesa/` num commit `Chore:`.

## Critérios
Ver `H.1` a `H.6` no `plan.json`.
