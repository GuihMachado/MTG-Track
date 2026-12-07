# Fase 1 — Chave da mesa nova

## Objetivo
Criar a chave que separa a mesa nova da de hoje. Ela fica desligada em produção, ligada em desenvolvimento, e pode ser ligada só no aparelho por `?mesa=nova`.

## Passos
1. Acrescentar `mesaAssento: boolean` aos dois arquivos de `environment`: `true` em `environment.ts` e `false` em `environment.prod.ts`.
2. Criar `src/app/pages/match/mesa-assento.flag.ts`, um serviço `providedIn: 'root'` com um `signal` `ligada`:
   - ao iniciar, lê `?mesa=nova|antiga` da URL e grava em `localStorage['mesa-assento']`;
   - sem parâmetro, usa o `localStorage` e, sem ele, o `environment`;
   - só roda no navegador (`isPlatformBrowser`).
3. Injetar a chave em `match.ts`, `life-grid.ts` e `radial-menu.ts`, sem mudar comportamento ainda. Os ramos entram nas fases seguintes.
4. Spec do serviço: os três caminhos de leitura e a persistência.
5. Rodar `ng test` com o preview parado e conferir a mesa com a chave desligada num build de produção.

## Arquivos
- `src/environments/environment.ts`, `environment.prod.ts`
- `src/app/pages/match/mesa-assento.flag.ts` (novo) + spec
- `src/app/pages/match/match.ts`, `life-grid/life-grid.ts`, `radial-menu/radial-menu.ts`

## Critérios
Ver `C1.1`, `C1.2` e `C1.3` no `plan.json`.
