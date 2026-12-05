# Fase 6 — Front: playgroup ativo, seletor e estado vazio

Repo: `MTG-ui`. Referência visual: mockups da fase 2 (mapa em `00-contexto-e-arquitetura.md`).

## Objetivo

O front passa a conhecer o playgroup ativo, enviá-lo em toda chamada, deixar trocar, e mostrar o
vazio a quem não tem playgroup — tudo invisível enquanto a API disser `enforced: false`.

## Passos

1. `src/app/models/playgroup.models.ts` e `src/app/services/playgroup-api.service.ts` (HTTP de
   `/playgroups`).
2. `src/app/shared/playgroup/playgroup.service.ts`: signals `enforced`, `list`, `active`
   (computed a partir do id guardado); `load()` chamado junto do `ProfileService.load()` (app
   abrindo logado e `SessionService.signIn`); `select(id)`; `clear()`. Guarda `playgroup-id` no
   `localStorage`. Id guardado que não está mais na lista → cai no primeiro da lista, ou em nenhum.
3. `shared/session/session.service.ts`: acrescentar `playgroup-id` às chaves que saem no logout e
   na sessão expirada, e chamar o `clear()` do serviço.
4. `interceptors/auth.interceptors.ts`: anexar `X-Playgroup-Id` no mesmo `clone` do Bearer quando
   houver ativo e `enforced`; tratar 403 `not-a-member` — avisar ("você não faz mais parte de…"),
   recarregar a lista, cair em outro playgroup ou no vazio, marcar o erro como já tratado (molde de
   `shared/http/session-expired.ts`). Não derruba a sessão.
5. Seletor + nome do ativo, conforme o mockup: em `shared/sidebar` (desktop) e na folha de
   `shared/header.component` (celular). Entradas "Criar playgroup" e "Gerenciar" levam às telas das
   fases 7 e 8 (rotas já declaradas aqui, sob demanda).
6. Troca: `select(id)` e navegação para `/dashboard`; o dashboard relê quando o ativo muda (lê o
   signal). Com `matchId` no `localStorage`, a troca é recusada com aviso (EC-003).
7. Estado vazio: componente sob demanda + guard em `app.routes.ts` nas rotas `/dashboard`, `/play`,
   `/matchs`, `/ranking`, `/estatisticas`, `/rules`. Com `enforced` e sem playgroup, a rota mostra o
   vazio com as duas ações; `/cards`, `/proxies`, `/colecao`, `/decks/*` e `/profile` seguem
   normais. "Tenho um link de convite" aceita o link colado e leva a `/convite/:token`.
8. `enforced: false` → nada disso renderiza e o cabeçalho não é enviado.
9. Specs Vitest para a lógica pura (escolha do ativo quando o guardado sumiu, bloqueio por
   partida). Rodar `ng test` com o `ng serve` parado.
10. Verificar no navegador com a API local (chave ligada e desligada), capturar os pares, rodar o
    `ng build` e registrar o tamanho do bundle inicial.
11. `C6.P`: sub-agent de contexto limpo julga os pares.

## Arquivos criados/alterados

- `MTG-ui/src/app/models/playgroup.models.ts`, `MTG-ui/src/app/services/playgroup-api.service.ts`,
  `MTG-ui/src/app/shared/playgroup/*` (serviço, seletor, estado vazio, specs) (novos)
- `MTG-ui/src/app/interceptors/auth.interceptors.ts`,
  `MTG-ui/src/app/shared/session/session.service.ts`, `MTG-ui/src/app/shared/sidebar/*`,
  `MTG-ui/src/app/shared/header.component/*`, `MTG-ui/src/app/app.routes.ts`,
  `MTG-ui/src/app/pages/dashboard/dashboard.ts`

## Critérios de aceite

Ver `C6.1` a `C6.9` e `C6.P` no `plan.json`.
