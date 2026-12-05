# Fase 7 — Front: criar playgroup e entrar por convite

Repo: `MTG-ui`. Referência visual: mockups da fase 2.

## Objetivo

Criar um playgroup e ver o link para compartilhar; abrir um link de convite e entrar — logado,
deslogado ou sem conta — sem perder o convite no caminho do cadastro por PIN.

## Passos

1. **Criar** (folha sob demanda, aberta pelo seletor e pelo estado vazio): campo de nome com a
   validação de 3 a 40 caracteres no campo (padrão de `shared/forms/validation-messages.ts`: erro
   no campo, toast só para resposta da API). Ao criar: recarrega a lista, ativa o playgroup novo e
   mostra o link `<origem>/convite/<token>` com copiar. Desistir volta para onde estava.
2. **Rota `/convite/:token`** em `app.routes.ts`, sob demanda e **sem `authGuard`**. A página chama
   `GET /invites/:token`:
   - inválido → tela "este convite não vale mais, peça um link novo" (FX-005);
   - logado → nome do playgroup + confirmar. Confirmar chama `accept`, ativa o playgroup e vai a
     `/dashboard`. Já membro → só ativa e avisa (EC-001). Com `matchId` no `localStorage` → entra,
     avisa, **não** troca o ativo nem sai da mesa (EC-002);
   - deslogado → nome do playgroup + "Entrar" e "Criar conta".
3. **Convite pendente**: chave `pending-invite` no `localStorage` com `{ token, accepted }`,
   gerida pelo `PlaygroupService` e incluída na limpeza do `SessionService`.
   - "Entrar" grava `{ token, accepted: false }` e vai ao login; depois do `signIn`, o
     `pages/login/login.ts` navega para `/convite/:token` em vez de `/dashboard`.
   - "Criar conta" grava `{ token, accepted: true }` e vai a `/register`. O fluxo segue como hoje
     (cadastro → login com o PIN do e-mail → `/criar-pin`); no `next` do `setPin` em
     `pages/set-pin/set-pin.ts`, com convite pendente aceito, chama `accept` antes de navegar.
   - Se o `accept` falhar por convite inválido (EC-012), a pessoa segue para o estado vazio com o
     aviso do FX-005. Sem convite pendente (outro aparelho, EC-006), fluxo normal.
   - O pendente é apagado ao concluir ou falhar.
4. Verificar no navegador com a API local (o PIN temporário sai no console da API fora de
   produção) os três caminhos completos e os casos de borda; capturar os pares.
5. `C7.P`: sub-agent de contexto limpo julga os pares.

## Arquivos criados/alterados

- `MTG-ui/src/app/pages/playgroup/create-sheet/*`, `MTG-ui/src/app/pages/invite/*` (novos)
- `MTG-ui/src/app/app.routes.ts`, `MTG-ui/src/app/shared/playgroup/playgroup.service.ts`,
  `MTG-ui/src/app/services/playgroup-api.service.ts`,
  `MTG-ui/src/app/shared/session/session.service.ts`, `MTG-ui/src/app/pages/login/login.ts`,
  `MTG-ui/src/app/pages/set-pin/set-pin.ts`

## Critérios de aceite

Ver `C7.1` a `C7.11` e `C7.P` no `plan.json`.
