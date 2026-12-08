# Fase 2 — Cabeçalho sem piscar (fora da chave)

## Objetivo
Corrigir o #26: o cabeçalho tem de nascer certo para a rota da primeira tela.

## Passos
1. **Medir antes.**
   - Use o build de produção local, com cache desligado, em 375x812.
   - Some os `layout-shift` (PerformanceObserver com `buffered`) em `/`, `/register`, `/dashboard` e `/matchs`.
   - Anote a origem de cada deslocamento.
2. **Criar `chromeFor(url, emptyPlaygroup)`.**
   - É uma função pura, num arquivo novo ao lado de `app.ts`.
   - Ela recebe as listas `hiddenRoutes`, `hiddenChildRoutes` e `bareRoutes` e as regras que hoje estão no `subscribe`.
   - Faça o spec do `C2.1`.
3. **Semear os signals no construtor de `app.ts`.**
   - Semeie `showHeader`, `safeTop`, `showShell` e `overArt` com `chromeFor(PlatformLocation.pathname, false)`.
   - O `NavigationEnd` passa a usar a mesma função.
4. **Medir depois (`C2.2`) e conferir a navegação (`C2.3`).**
   - Confira também o caso do playgroup vazio e registre se ele pisca.
5. **Publicar.** Commite e faça push. Esta fase vale para todos, fora da chave.

## Arquivos
- `src/app/app.ts`
- `src/app/app-chrome.ts` (novo) + spec. O nome é livre, mas tem de ficar ao lado de `app.ts`.

## Critérios
Ver `C2.1`, `C2.2` e `C2.3` no `plan.json`.
