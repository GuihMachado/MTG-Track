# Fase 5 — Grade da Coleção por lotes (fora da chave)

## Objetivo
A grade da Coleção desenha as cartas aos poucos, conforme a rolagem. A tela não muda.

## Passos
1. Em `collection.ts`:
   - criar `gridWindow = signal(60)` e um computed `gridItems = visible().slice(0, gridWindow())`;
   - criar um `effect` que volta a janela para 60 quando a busca, o filtro, a ordem ou a aba mudam.
2. Em `collection.html`, no modo grade:
   - percorrer `gridItems()`;
   - pôr uma sentinela no fim, com IntersectionObserver (só no navegador), que soma 60 enquanto houver mais.
3. Medir o desenho inicial antes e depois com uma coleção QA grande.
4. Conferir que o modo lista e o print da grade ficam iguais aos de antes.

## Arquivos
- `src/app/pages/collection/collection.ts`, `collection.html`

## Critérios
Ver `C5.1` e `C5.2` no `plan.json`.
