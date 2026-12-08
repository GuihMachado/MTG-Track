# Fase 3 — Painel Gestos da mesa

## Objetivo
A fatia Gestos abre o painel "Gestos da mesa" (mudança 5 de `docs/ux/mesa-leitura.md`).

## Passos
1. Signal `gesturesOpen` em `match.ts`. `onCommand({ kind: 'gestures' })` fecha a rosca e abre o painel.
2. Painel em `match.html`, no molde de `restartAsk`:
   - `.restore-veil`, com clique que fecha;
   - `section.restore.plate-high` com `role="dialog"`, `aria-modal` e `aria-labelledby`.
3. Conteúdo do painel:
   - título "Gestos da mesa";
   - lista de seis linhas, cada uma com um pictograma SVG `aria-hidden` e o texto exato da tabela **Textos** de `docs/ux/mesa-leitura.md`;
   - botão Entendi, que fecha.
   - Os pictogramas seguem a decisão `pictogramas-gestos`: traço único, no estilo dos ícones da rosca.
4. Escape fecha. Siga o padrão já usado nos outros painéis, ou um `HostListener` em `match.ts` que só reage com o painel aberto.
5. O toque no véu não chega ao assento de trás.
6. Não há marca de "já viu" nem abertura automática (decisão `gestos-so-no-menu`).
7. Conferir o painel na horizontal, o caso da mesa, e também em 375x812 retrato: sem corte e sem rolagem horizontal.

## Arquivos
- `src/app/pages/match/match.ts`, `match.html` e `match.css`

## Critérios
Ver `C3.1`, `C3.2` e `C3.3` no `plan.json`.
