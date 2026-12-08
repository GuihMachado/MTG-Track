# Fase 5 — Foco pelo teclado e resposta ao toque

## Objetivo
Mudanças 3 e 4 de `docs/ux/mesa-leitura.md`, só com a chave ligada.

## Passos
1. **Modalidade:** `src/app/pages/match/input-modality.ts`.
   - Liga `data-input="keyboard"` no `<html>` com Tab, setas, Enter e Espaço.
   - Tira a marca no `pointerdown`.
   - Roda só no navegador e só com a chave ligada, e sai no destroy da mesa.
   - Tem spec da lógica pura.
2. **Anel:** com `.leitura`, as regras de anel da mesa passam a valer sob `:root[data-input='keyboard']` e deixam de depender de `pointer`. Isso vale para:
   - a fatia e o centro da rosca (`radial-menu.css`);
   - o `.hub` (`table-hub.css`);
   - o `.tap` e o `.chip` (`life-grid.css`).
   - As regras `@media (pointer: coarse)` de hoje ficam para a chave desligada.
3. **Foco na rosca:** `FocusTrap` do `@angular/cdk/a11y` no `svg.wheel`.
   - Ao abrir, o foco vai à primeira fatia.
   - Ao trocar de vista, o foco vai à primeira fatia da vista nova.
   - Ao fechar, o foco volta ao `.hub`: exponha um `focus()` no `TableHub` ou use uma referência pelo `match.ts`.
4. **Painéis do centro:** a mesma armadilha e a mesma volta em Gestos, Recomeçar, Fechar sem vencedor e Quem venceu?.
   - Em Quem venceu?, a escolha é feita nos assentos. Decida se a armadilha inclui a mesa e registre no `plan.json`.
5. **Toque:**
   - `.slice:active` e `.center:active` com `transform-box: fill-box`, `transform-origin: center`, `scale` levemente menor e `fill` mais claro.
   - Com `prefers-reduced-motion: reduce`, só o `fill` muda.
   - O `.hub:active` já existe.
6. **Provas:** `C5.1`, `C5.2` e `C5.5` com teclado real. `C5.3` com emulação de celular (`pointer: coarse`).

## Arquivos
- `src/app/pages/match/input-modality.ts` (novo) + spec
- `src/app/pages/match/radial-menu/radial-menu.ts`, `.html` e `.css`
- `src/app/pages/match/life-grid/table-hub/table-hub.ts` e `.css`
- `src/app/pages/match/life-grid/life-grid.css`
- `src/app/pages/match/match.ts` e `match.html`

## Critérios
Ver `C5.1` a `C5.5` no `plan.json`.
