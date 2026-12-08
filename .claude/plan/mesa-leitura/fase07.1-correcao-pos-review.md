# Fase 7.1 — Correção pós-review (ciclo 1)

## Objetivo
Corrigir os achados técnicos da revisão por contexto limpo (`pr-review-guiado --as-phase`) do diff `e1b235e..021f82a`. Todos são de severidade baixa e ficam atrás de `mesaLeitura`; nenhum muda o desenho aprovado.

## Passos
1. **Quebra do nome longo (`src/app/pages/match/radial-menu/label-fit.ts:43`).**
   - Hoje, em `wrapText`, uma palavra maior que uma linha que não é a última é cortada com "…" ali mesmo.
   - Com mais palavras, o "…" fica no meio: "Maximili… Souza".
   - Com uma palavra só, a segunda linha fica vazia: "Abcd…" numa linha só.
   - Corrigir: o "…" só aparece na última linha. Se a palavra não cabe numa linha que não é a última, quebre-a por caractere e leve o resto para a linha seguinte (ou outra regra equivalente que use a segunda linha).
   - Atualizar `label-fit.spec.ts`: o caso "corta uma palavra maior que a linha" passa a usar as duas linhas, e entra um caso com palavra longa seguida de outra.
2. **Medida antes da fonte (`src/app/pages/match/radial-menu/radial-menu.ts:243-253`).**
   - O corte pela largura mede no canvas com `Inter`. Se aquele peso ainda não carregou (o fontsource carrega cada peso quando é usado), o canvas mede com a fonte de reserva.
   - O `wheel` não é recalculado quando a fonte chega. Na vista raiz, nada relê o relógio.
   - Corrigir: um signal de fontes prontas (`document.fonts.ready` / `loadingdone`, ou `document.fonts.load` dos pesos 400/500/600/700 a 13,4px e 17px ao montar). O `wheel` (ou `fitCenter`/`layout`) passa a ler esse signal, só no navegador e só com a chave ligada.
3. **"a cada 10 min" fixo no texto (`src/app/pages/match/radial-menu/radial-menu.ts:299`).**
   - O texto repete à mão `AUTOSAVE_MS` (`table-state.ts:6`).
   - Corrigir: derive o texto de `AUTOSAVE_MS`, por exemplo `` `a cada ${AUTOSAVE_MS / 60000} min` ``, para não descasar se o intervalo mudar.
4. Rodar `ng test` e `ng build` (sem `ng serve` aberto) e colher a evidência de runtime de cada critério.

## Arquivos
- `src/app/pages/match/radial-menu/label-fit.ts` + spec
- `src/app/pages/match/radial-menu/radial-menu.ts`

## Critérios
Ver `CR.1`, `CR.2` e `CR.3` no `plan.json`.
