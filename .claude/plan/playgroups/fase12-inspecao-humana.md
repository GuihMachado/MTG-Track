# Fase 12 — Inspeção humana e virada em produção

O que só o usuário fecha. A fase fica `awaiting-human` até todos os itens estarem `met`.

## H.1 — Prints das telas, par a par

Arquivos em `.claude/plan/playgroups/pr/images/`. Para cada item, conferir o par
`app-… × mockup-…` e o veredito que o `C<n>.P` da fase registrou. Reprovação gera fase de correção;
não reabre fase `done`.

- print de `C6.1` (fase6 — seletor): lista dos playgroups com o ativo marcado.
- print de `C6.2` (fase6 — navegação): nome do ativo no menu lateral (1440px) e na folha (375px).
- print de `C6.5` (fase6 — seletor bloqueado): aviso de partida em andamento, troca recusada.
- print de `C6.6` (fase6 — estado vazio): "Criar playgroup" e "Tenho um link de convite".
- print de `C7.1` (fase7 — criar): formulário só com o nome.
- print de `C7.2` (fase7 — criar, erro): mensagem no campo para nome inválido.
- print de `C7.3` (fase7 — criar, sucesso): link de convite com copiar.
- print de `C7.4` (fase7 — convite logado): nome do playgroup e confirmação.
- print de `C7.5` (fase7 — convite deslogado): entrar e criar conta.
- print de `C7.6` (fase7 — convite inválido): aviso, sem revelar nada do playgroup.
- print de `C8.1` (fase8 — gestão, membro): lista com papéis e link, sem ações administrativas.
- print de `C8.2` (fase8 — gestão, dono): ações de dono.
- print de `C8.3` (fase8 — remover): confirmação com a opção de renovar o link.
- print de `C8.4` (fase8 — dono saindo): explicação e lista para transferir a posse.
- print de `C8.5` (fase8 — apagar): confirmação digitando o nome.
- print de `C9.1` (fase9 — perfil): total geral com vitórias, partidas e win rate.

Veredito de paridade de cada grupo: `C6.P`, `C7.P`, `C8.P`, `C9.P`.

## H.2 — Resíduos escalados

Preenchido durante a execução, item a item com o ID de origem: divergências de paridade que
sobraram do teto de 2 rodadas ("`C7.P`: paridade exceto …"), `C<n>.P` fechados por auto-veredito
sem sub-agent, e achados técnicos que sobraram do teto da revisão.

## H.3 — Decisões de negócio da revisão

Os achados de negócio/UX levantados pelo `pr-review-guiado`, cada um com a decisão do usuário.

## H.4 — Virada em produção

Ocupa o lugar do "abrir o PR": o fluxo é direto na `master`. Roteiro completo no `MTG/README.md`
(seção "Virada para playgroups"). Na pasta `MTG`, com `DATABASE_URL` de produção só na chamada:

1. `node scripts/snapshot-jogo.mjs` → guardar o retrato de antes.
2. `node scripts/virada-playgroups.mjs --owner-email=<e-mail da conta do Guilherme>` → conferir as
   contagens impressas.
3. No Render, definir `PLAYGROUPS_ENFORCED=true` e aguardar o reinício.
4. `node scripts/snapshot-jogo.mjs` → diff com o de antes: vazio (CA-011.3).
5. Abrir o app com a conta de sempre: Magicria ativa, mesmos números (FX-008).
6. Criar uma conta nova sem convite: estado vazio (CA-011.4).
7. Se houver contas de teste ou de terceiros na Magicria, removê-las pelo app (pergunta em aberto 1
   da concepção).

Rollback a qualquer momento: desligar `PLAYGROUPS_ENFORCED` no Render.

## H.5 — Promoção ao ledger

Criar `MTG-ui/docs/decisions.md` (ledger estilo ADR: id, data, decisão, rationale, source,
rejected, `status: active`) com as decisões `scope:"project"` do `plan.json` que valem para features
futuras: `dado-de-jogo-x-dado-de-cartas` e `dark-launch-na-master`. Commit + push.

## H.6 — Remover a pasta do plano

Depois do `H.5`: `git rm -r .claude/plan/playgroups` no `MTG-ui`, commit
`Chore: encerrar plano playgroups`, push. O plano continua recuperável por
`git log --diff-filter=D -- .claude/plan/`.

## Critérios de aceite

Ver `H.1` a `H.6` no `plan.json`.
