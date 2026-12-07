# Fase 11 — Inspeção humana e virada

## Objetivo
Guilherme confere, decide o que ficou e faz a virada em produção.

## Passos
1. **`H.1` — prints contra os rascunhos.** Cada item tem o print em `pr/images/`, a tela correspondente em `docs/ux/wireframes-mesa-assento.html` e o veredito do agente:
   - print de `C3.2` (fase 3 — histórico): marca "Sem vencedor · fora do ranking" no cartão e no detalhe;
   - print de `C4.5` (fase 4 — assento em vida, mesa de 4): arte no fundo, contadores abaixo da vida, sem setas;
   - print de `C4.6` (fase 4 — mesa de 6): sem nome do jogador, arte no fundo;
   - print de `C4.7` (fase 4 — assento em contador): título e ícone grandes e borda;
   - print de `C5.2` (fase 5 — dano de comandante): arte de origem no fundo, nome, dono, dano total, − e +, variação;
   - print de `C5.4` (fase 5 — assento fora): "FORA" grande, sem arte;
   - print de `C6.1` (fase 6 — menu da mesa): as 6 fatias, Recomeçar e Encerrar opostas;
   - print de `C7.1` (fase 7 — escolher o vencedor): mesa escura, "Venceu?" em cada assento, nada marcado;
   - print de `C7.2` (fase 7 — confirmar a vitória): confirmação dentro do assento;
   - print de `C7.3` (fase 7 — fechar sem vencedor): confirmação e aviso no painel;
   - print de `C8.1` (fase 8 — abrir sem rede): mesa aberta com o ponto de "não salvo";
   - print de `C8.2` (fase 8 — sem conexão): "Tentar de novo" e "Ir ao painel".
2. **`H.T` — toque e deslize no celular real.**
   - Guilherme joga com `?mesa=nova` no próprio celular, em mesa de 4 e de 6.
   - Toca rápido nas laterais (vida, contador, − e + do dano) e desliza de lado nos mesmos lugares.
   - Anota todo toque perdido, ajuste indevido ou troca de modo indevida.
   - Problema vira fase de correção antes da virada; a folga de 10 px e o limiar de 36 px podem ser ajustados.
3. **`H.2`:** resíduos visuais escalados e vereditos sem sub-agent, item a item.
4. **`H.3`:** decisões de negócio levantadas na revisão.
5. **`H.4` — virada:**
   - Guilherme roda o SQL de `closed_at` em produção e `npm run db:check`;
   - push da API e Render no ar;
   - `mesaAssento: true` em `environment.prod.ts`, commit e push para a Vercel;
   - uma partida real encerrada com e sem vencedor em produção.
6. **`H.5`:** promover ao `docs/decisions.md` as decisões `scope: "project"` (`closed-at`, `finish-idempotente`).
7. **`H.6`:** remover `.claude/plan/mesa-assento/` num commit `Chore:`. Não há Action de limpeza.

## Critérios
Ver `H.1`, `H.T`, `H.2`, `H.3`, `H.4`, `H.5` e `H.6` no `plan.json`.
