# Fase 8 — Front: gestão do playgroup

Repo: `MTG-ui`. Referência visual: mockups da fase 2.

## Objetivo

A tela de gestão do playgroup ativo: membros e papéis, link de convite, renomear, sair, transferir
a posse e apagar — cada ação visível só para o papel que pode executá-la.

## Passos

1. Rota `/playgroup` em `app.routes.ts`, sob demanda, com `authGuard`; alcançada pelo seletor.
   Carrega `GET /playgroups/:id` do ativo em signals.
2. Lista de membros com o papel de cada um; link de convite com copiar, para todo membro.
3. Ações por papel (a API é a autoridade; a tela só esconde o que não cabe):
   - dono: promover, rebaixar, remover qualquer um menos a si, transferir a posse, renomear,
     renovar o link, apagar;
   - admin: remover membro comum, renomear, renovar o link, sair;
   - membro: sair.
4. Remover: confirmação com a opção "renovar o link de convite" (manda `renewInvite`); ao voltar,
   lista e link atualizados com a resposta.
5. Sair: confirmação (`NotificationService.confirm`); depois, recarrega a lista de playgroups e cai
   em outro ou no estado vazio. Dono: em vez de sair, a explicação de transferir antes e a lista de
   membros para escolher; sendo o único membro, só a ação de apagar.
6. Apagar: diálogo (`hlm-alert-dialog`) que só habilita o botão quando o nome digitado bate;
   depois, mesma queda do sair.
7. Renomear: o nome novo reflete no seletor e na navegação (o `PlaygroupService` recarrega a lista).
8. Recusa por papel (403 da fase 5) em qualquer ação: aviso + recarregar o detalhe, para a tela
   passar a mostrar o papel atual (EC-011).
9. Verificar no navegador com três contas (dono, admin, membro); capturar os pares.
10. `C8.P`: sub-agent de contexto limpo julga os pares.

## Arquivos criados/alterados

- `MTG-ui/src/app/pages/playgroup/manage/*` (novo)
- `MTG-ui/src/app/app.routes.ts`, `MTG-ui/src/app/services/playgroup-api.service.ts`,
  `MTG-ui/src/app/shared/playgroup/playgroup.service.ts`

## Critérios de aceite

Ver `C8.1` a `C8.7` e `C8.P` no `plan.json`.
