# Fase 9 — Front: total geral no perfil e ensaio da virada

Repo: `MTG-ui` (código) + ensaio local envolvendo o `MTG`.

## Objetivo

Fechar a última superfície (total geral no perfil) e ensaiar a virada de ponta a ponta localmente,
com os dois lados prontos, antes de ela acontecer em produção no `H.4`.

## Passos

1. Perfil: bloco do total geral em `pages/profile` conforme o mockup, lendo a rota de total da fase
   4 pelo `services/match-service.ts`. Só três números; nada de adversários, partidas ou nomes de
   playgroup. Não aparece com `enforced: false`.
2. Nova partida (`pages/new-match`): conferir no navegador que a escolha de jogador
   (`UserService.getUsers`) e a folha de empréstimo (`lend-sheet`, decks da mesa) só mostram
   membros e decks do playgroup ativo — o servidor já filtra; aqui é a prova na tela. Ajustar o que
   a tela presumir sobre "todos os usuários".
3. **Ensaio da virada**, numa cópia do banco local, API e front locais:
   1. chave desligada: `snapshot-jogo.mjs --local` → retrato A;
   2. `virada-playgroups.mjs --owner-email=<conta do Guilherme no banco local> --local`;
   3. ligar `PLAYGROUPS_ENFORCED` e reiniciar a API;
   4. retrato B (lido como membro da Magicria) e diff A × B;
   5. no navegador, com uma sessão aberta **antes** do passo 2 (token válido, sem `playgroup-id` no
      `localStorage`): recarregar e conferir que cai na Magicria com os mesmos dados (FX-008);
   6. criar uma conta nova, sem convite: estado vazio e 409 nas rotas de jogo (CA-011.4);
   7. desligar a chave e conferir que o app volta ao comportamento anterior (rollback).
4. Capturar o par do perfil. `C9.P`: sub-agent de contexto limpo julga.

## Arquivos criados/alterados

- `MTG-ui/src/app/pages/profile/*`, `MTG-ui/src/app/services/match-service.ts`,
  `MTG-ui/src/app/models/match.models.ts`
- `MTG-ui/src/app/pages/new-match/*` (só se a conferência pedir ajuste)

## Critérios de aceite

Ver `C9.1` a `C9.5` e `C9.P` no `plan.json`.
