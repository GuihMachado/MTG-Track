# Fase 10 — Documentação

Repos: `MTG`, `MTG-ui` e o `CONTEXT.md` da pasta-mãe (não versionado; só edita).

## Objetivo

Deixar escrito o que a entrega mudou e, principalmente, o roteiro que o usuário segue na virada.

## Passos

1. `MTG/README.md`:
   - `PLAYGROUPS_ENFORCED` na tabela de variáveis opcionais;
   - seção "Playgroups": o cabeçalho `X-Playgroup-Id`, as rotas `/playgroups` e `/invites`, os
     status de recusa (403 `not-a-member`, 409 `no-playgroup`), a regra dado de jogo × dado de
     cartas;
   - `npm test` e o banco de teste;
   - **"Virada para playgroups"**, passo a passo com os comandos de PowerShell: retrato antes →
     `virada-playgroups.mjs --owner-email=…` → ligar a variável no Render → retrato depois e diff →
     conferir com conta nova. E o **rollback**: desligar a variável.
2. `MTG-ui/README.md`: rotas `/convite/:token` e `/playgroup`, as chaves `playgroup-id` e
   `pending-invite`, e o fato de o front seguir o `enforced` da API.
3. `CONTEXT.md` (pasta-mãe): público (segundo grupo), seção de funcionalidades (playgroups, papéis,
   convite), entidades e endpoints, e a regra de negócio dado de jogo × dado de cartas.

## Arquivos criados/alterados

- `MTG/README.md`, `MTG-ui/README.md`, `D:\Projetos\MTG-track\CONTEXT.md`

## Critérios de aceite

Ver `D.1`, `D.2`, `D.3` no `plan.json`.
