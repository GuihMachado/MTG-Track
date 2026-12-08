# Fase 8.1 — Correção pós-review (ciclo 1)

## Objetivo
Corrigir o achado técnico da revisão de contexto limpo (`pr-review-guiado --as-phase`) sobre o diff `a6ec687..HEAD`.

## Achado
**`src/app/shared/screen/scroll-lock.ts:31` (média)**
- `lock()` põe `overflow: hidden` inline no `<html>`. No desktop com barra de rolagem clássica (Windows, Firefox/Edge/Chrome com barra sempre visível), a barra some e a página de trás anda para a direita a largura dela (~15–17 px) ao abrir a folha, e volta ao fechar.
- Nas duas folhas que abrem como diálogo do CDK (`create-sheet`, `paste-invite-sheet`) é regressão: o bloqueio do CDK (`cdk-global-scrollblock`) usa `overflow-y: scroll` justamente para manter a barra, e o inline `hidden` vence a classe.
- Nas outras quatro folhas (`lend-sheet`, `quick-deck-sheet`, `change-pin-sheet`, `filters-sheet` modal) é um pulo novo no desktop.

## Passos
1. Em `ScrollLock.lock()`:
   - com o `<html>` sob `cdk-global-scrollblock`, só contar e guardar a posição. Não mexer em `overflow`, porque o CDK já trava a rolagem;
   - fora do CDK, junto com `overflow: hidden`, pôr `scrollbar-gutter: stable` inline no `<html>`, guardando o valor anterior. Isso reserva o lugar da barra. Se `scrollbar-gutter` não bastar em algum navegador, compensar com `padding-right` igual a `innerWidth - clientWidth`.
2. Em `unlock()`, devolver `overflow` e `scrollbar-gutter` (e `padding-right`, se usado) aos valores guardados. Manter a regra atual de deixar a posição com o CDK quando ele ainda bloqueia.
3. No `scroll-lock.spec.ts`:
   - sob o CDK, `lock()` não altera `style.overflow`;
   - fora do CDK, `lock()` põe `scrollbar-gutter: stable` e `unlock()` devolve o valor anterior;
   - os quatro testes de hoje continuam passando.
4. Provas de runtime:
   - **CR1.1:** desktop com barra visível;
   - **regressão de C6.2:** celular emulado, a página de trás não rola e a posição volta.

## Arquivos
- `src/app/shared/screen/scroll-lock.ts`
- `src/app/shared/screen/scroll-lock.spec.ts`

## Critérios
Ver `CR1.1` no `plan.json`.
