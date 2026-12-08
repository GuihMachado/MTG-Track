# Fase 3 — Entrada mais rápida (fora da chave)

## Objetivo
Levar o LCP de `/` e `/register` para menos de 2,5 s (#30), sem mudar nada que se veja.

## Passos
1. **Medir antes.**
   - Rodar o Lighthouse 12 no celular, como em `docs/ux/baseline-2026-12.md`, sobre o build de produção servido localmente.
   - Registrar o LCP, a seção "Reduce unused JavaScript" e o tamanho do `initial` no `npm run build`.
2. **Descobrir o que a entrada carrega e não usa.**
   - Ver o que vem de `app.config.ts` e dos provedores globais.
   - Ver os ícones registrados.
   - Ver os serviços que `app.ts` chama no construtor: `profile.load`, `playgroups.load` e `finishQueue.flush`. Eles fazem rede e puxam código mesmo na tela de entrada sem sessão.
3. **Cortar o que puder sair do caminho inicial.**
   - Pode ser via carga sob demanda, condição de sessão ou `@defer`.
   - Não pode mudar o comportamento das telas logadas.
4. **Conferir a fonte do parágrafo do LCP:**
   - `font-display`;
   - preload;
   - subset.
5. **Medir depois (`C3.1`, `C3.2`).**
   - Conferir que nada mudou (`C3.3`).
   - Fazer commit e push.
   - Repetir o Lighthouse na Vercel e registrar o resultado.
6. **Se a meta não fechar em 2 rodadas:** registrar o número em `residuos` com o que ainda pesa. A fase não trava.

## Arquivos
- `src/main.ts`, `src/app/app.config.ts`, `src/app/app.ts`
- `src/styles.css` e `src/index.html` (para a fonte)
- Os serviços que `app.ts` chama no construtor, se a correção passar por eles

## Critérios
Ver `C3.1`, `C3.2` e `C3.3` no `plan.json`.
