# Entrada e app inteiro — contexto e arquitetura

## Contexto
Este é o segundo pacote da Fase 4 com o que sobrou do backlog, depois do pacote Mesa (já em produção). Guilherme aprovou em 2026-12-08 as seis mudanças de `docs/ux/entrada-app.md`, com os rascunhos em `docs/ux/wireframes-entrada-app.html`. O pacote é só de front: não tem API nem SQL.

**Resultado esperado:**
- a carga fria não pula;
- a entrada abre em menos de 2,5 s;
- o erro de login fica na tela até a pessoa agir;
- os textos param de contradizer o produto;
- os botões respondem ao dedo;
- as folhas e as listas se comportam como num app instalado.

## Decisões travadas
As decisões desta feature estão em `decisions` no `plan.json`.

- **Humanas (fixas):**
  - `pacote-aprovado`;
  - `confirmacoes-no-aviso`;
  - `sem-leitor-de-tela`;
  - `sem-puxar-para-atualizar`.
- **Inferidas (reabríveis com motivo):**
  - `chave-entrada-app`;
  - `correcoes-invisiveis-fora-da-chave`;
  - `cabecalho-semeado-pela-url`;
  - `linha-de-erro-compartilhada`;
  - `trava-de-rolagem-unica`.

As entradas `active` do ledger `docs/decisions.md` que valem aqui:
- feature de várias fases sobe atrás de uma chave desligada;
- o app não otimiza engajamento;
- o e-mail serve só para o PIN;
- o app não tem modelo de receita (por isso "grátis · sem anúncios");
- as quatro decisões de 2026-12-08 deste pacote e a aprovação dele;
- o retângulo de foco do navegador não aparece (memória "Sem contorno quadrado"): nenhum `:active` ou `:focus` novo pode trazer o outline de volta.

**Fork emergente:** uma decisão nova durante a execução vai para o `decisions` do `plan.json`, com `source: "inferred"` e o `scope` da fase. Se valer para features futuras, vai também para `docs/decisions.md`. Nunca decida em silêncio.

## Arquivos relevantes
- **Chave**
  - O molde é `src/app/pages/new-match/montar-mesa.flag.ts` com o spec dele.
  - Os environments são `src/environments/environment.ts` e `environment.prod.ts`. Hoje só têm `montarMesa`.
- **Cabeçalho**
  - `src/app/app.ts`:
    - os signals `showHeader = signal(true)`, `safeTop`, `showShell` e `overArt`;
    - as listas `hiddenRoutes`, `hiddenChildRoutes` e `bareRoutes`;
    - as regras dentro do `subscribe` de `NavigationEnd`;
    - `overArt`, que já é semeado no construtor.
  - `src/app/app.html` usa os quatro signals.
- **Entrada**
  - `src/app/pages/login/login.ts`: `notify.apiError` com `byStatus` 401 e uma `description`. O sucesso usa `notify.success`.
  - `login.html`: a assinatura `span.signature` em 10px, na linha 112.
  - `src/app/pages/register/register.ts`: `notify.apiError` com fallback.
  - `register.html`: o placeholder "Machadao".
  - `src/app/pages/recover-pin/recover-pin.ts`: `notify.apiError`.
  - `src/app/pages/set-pin/set-pin.ts`:
    - `notify.apiError`;
    - os avisos de tempo esgotado e de convite inválido, que continuam como estão.
  - `src/app/shared/notification/notification.service.ts`: `apiError`, `messageFrom` e `confirm`. O `confirm` não muda.
  - `src/app/shared/forms/`: `validation-messages.ts` e `pin-rules.ts`. É onde mora a linha de erro nova.
  - Os endpoints ficam em `src/app/services/auth-service.ts`: `/auth/login`, `/auth/register`, `/auth/forgot-pin` e `/auth/set-pin`.
- **Textos com "Email" e "email"** (amostra; a varredura do `C5.2` acha o resto):
  - `src/app/pages/profile/profile.html` (rótulo e erro);
  - `pages/invite/invite.html`;
  - `pages/recover-pin/recover-pin.html`;
  - a `description` do 401 em `login.ts`.
- **Botões:** `libs/ui/button/src/lib/hlm-button.ts`. As variantes usam `hover:-translate-y-px active:translate-y-0`, e no toque nada muda.
- **Folhas**
  - `pages/new-match/lend-sheet/`;
  - `pages/new-match/quick-deck-sheet/`;
  - `pages/profile/change-pin-sheet/`;
  - `pages/playgroup/create-sheet/`;
  - `shared/playgroup/paste-invite-sheet.ts`;
  - `pages/collection/filters-sheet/`.
  - O utilitário de trava fica em `src/app/shared/screen/`, onde está o `screen.service.ts`.
- **Linha de partida:** `src/app/shared/match-card/match-card.component.css`.
- **Apagar playgroup:** o `input#delete-name` em `src/app/pages/playgroup/manage/manage-dialog.html:72`.
- **Carga**
  - `angular.json`: o orçamento `initial` avisa em 500 kB e dá erro em 1,5 MB.
  - `src/main.ts` e `src/app/app.config.ts`: o que entra no bundle inicial.
  - `docs/ux/baseline-2026-12.md`: o método do Lighthouse e os números de antes. O LCP é o parágrafo sob o título, e o atraso vem do JS e da fonte.
- **Desenho**
  - `docs/ux/entrada-app.md` traz as tabelas **Estados** e **Textos**, de onde sai todo texto novo.
  - `docs/ux/wireframes-entrada-app.html` traz as telas:
    - `scr-login-erro`;
    - `scr-cadastro`;
    - `scr-toque`;
    - `scr-folha`.

## Arquitetura alvo
- **`EntradaAppFlag`** em `src/app/shared/entrada-app.flag.ts`:
  - `readEntradaApp` pura;
  - `?entrada=` na URL;
  - `localStorage["entrada-app"]`.
  - Com a chave ligada, `app.ts` põe `entrada-nova` no `<html>`, pelo `DOCUMENT`, e o CSS global se pendura nessa classe.
- **`chromeFor(url, emptyPlaygroup)`** é uma função pura, num arquivo novo ao lado de `app.ts` e com spec.
  - Devolve `{ showHeader, safeTop, showShell, overArt }`.
  - O construtor semeia os quatro signals com `PlatformLocation.pathname`.
  - O `NavigationEnd` chama a mesma função.
- **Carga**
  - Primeiro medir o que entra no bundle inicial, com `npm run build -- --stats-json` ou pelo Lighthouse. Depois tirar da rota de entrada o que ela não usa: provedores globais, ícones e bibliotecas carregadas no `app.config`.
  - Conferir a fonte: `font-display` e preload da fonte do parágrafo do LCP.
  - Nada visível muda.
- **`app-form-error`** fica em `src/app/shared/forms/`.
  - Recebe o título e uma ajuda opcional.
  - Usa `role="alert"`, como os erros de campo da entrada já fazem.
  - Cada uma das quatro telas ganha um signal `apiError`. Ele é preenchido no `error` do subscribe com `notify.messageFrom` e o mesmo `byStatus`, e limpo no `valueChanges` do formulário e no envio.
- **Botões:** a regra global fica em `styles.css`, sob `html.entrada-nova`.
  - `[hlmBtn]:active` e os botões principais da entrada ganham `scale: 0.97`.
  - Com `prefers-reduced-motion: reduce`, o `scale` não muda; o fundo escurece.
  - Sem outline.
- **Trava de rolagem:** `shared/screen/scroll-lock.ts`.
  - Tem `lock()` e `unlock()` com contador.
  - Usa `overflow: hidden` no `<html>` e guarda e devolve `scrollY`.
  - As seis folhas chamam a trava ao abrir e ao fechar.
- **Seleção:** `user-select: none` na linha de `match-card`, sob `html.entrada-nova`.

## Riscos
- **SSR e o cabeçalho:**
  - No servidor, `router.url` ainda é "/" no construtor. Por isso a semente vem do `PlatformLocation`.
  - `playgroups.empty()` ainda não é conhecido na carga. A semente supõe que não está vazio, e o `NavigationEnd` corrige.
  - Medir se esse caso raro pisca.
- **Orçamento:** o bundle inicial já esteve no limite (commit 864cd14 tirou Regras e Proxies para caber). A fase 3 não pode fazer o build crescer.
- **`hlmBtn` em todo o app:** o `scale` no `:active` não pode quebrar botões dentro de listas que já transformam o pai.
  - Conferir a mesa, que tem botões próprios.
  - Conferir a Nova partida.
- **Folhas com `overflow: hidden` no `<html>`:** no iOS a página pode pular para o topo. Guarde e devolva `scrollY` e prove isso no `C6.2`.
- **`ng test` trava com `ng serve` rodando:** pare o preview antes de rodar os testes.

## Validação global
Ver `globalValidation` no `plan.json`.
