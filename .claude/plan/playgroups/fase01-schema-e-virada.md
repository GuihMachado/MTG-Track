# Fase 1 — Schema, script de virada e arranjo de testes

Repo: `MTG`. **Nenhuma mudança no que a API executa** — entidades, serviços e rotas ficam intactos,
então o push desta fase é inócuo em produção.

## Objetivo

Deixar prontos e ensaiados localmente o SQL de preparação, o script da virada, o retrato que prova
"nenhum número mudou" e o `npm test` que as fases 3 a 5 usam.

## Passos

1. Antes de tocar em qualquer coisa, tirar o **retrato de referência** do banco local (passo 4 cria
   o script; guarde a saída fora do repo) — é contra ele que as fases 3 e 4 comparam.
2. Escrever `MTG/db/2026-12-04-playgroups.sql`, no molde dos outros `db/*.sql` (cabeçalho dizendo
   para rodar em produção antes do backend; idempotente):
   - `CREATE TABLE IF NOT EXISTS playgroups` e `playgroup_members` (forma em
     `00-contexto-e-arquitetura.md`, seção Banco);
   - índice único `(playgroup_id, user_id)` e índice único parcial `WHERE role = 'owner'`;
   - `ALTER TABLE matches ADD COLUMN IF NOT EXISTS playgroup_id uuid` + FK `ON DELETE CASCADE`;
   - `ALTER TABLE house_rules ADD COLUMN IF NOT EXISTS playgroup_id uuid` único + FK cascade;
   - índice em `matches(playgroup_id)`.
   Nomes de coluna conferidos contra o que o TypeORM gera para as entidades da fase 3 (as colunas
   existentes usam camelCase entre aspas — `"isFun"`, `"tableState"` — e as FKs usam `snake_case`).
3. Acrescentar as tabelas e colunas novas a `TABLES`/`COLUMNS` de `MTG/scripts/check-schema.mjs`,
   apontando para o arquivo novo.
4. Escrever `MTG/scripts/snapshot-jogo.mjs` (só leitura; mesmos `--local` / `DATABASE_URL` do
   `run-sql.mjs`): imprime um JSON estável e ordenado com o ranking, a lista de partidas (jogadores,
   comandantes, vencedor, duração, 4Fun), as estatísticas e os decks recentes de cada conta, e o
   documento de Regras da Casa. Calcula direto no banco com as mesmas regras do `match-service.ts`
   (4Fun fora do ranking, só partida finalizada, jogador sem vitória listado com zero).
5. Escrever `MTG/scripts/virada-playgroups.mjs --owner-email=<email> [--local]`, reusando a
   configuração de conexão do `run-sql.mjs`. Numa transação:
   - recusa se `playgroups` tiver qualquer linha ("virada já feita");
   - recusa se o e-mail não existir;
   - cria o playgroup `Magicria` com token de convite aleatório;
   - vincula todas as contas (`owner` para a do e-mail, `member` para o resto);
   - atribui todas as partidas com `playgroup_id` nulo e a linha de `house_rules`;
   - imprime as contagens (contas, partidas, regras) e o alvo do banco sem segredo.
6. Montar o arranjo de teste: script `test` no `MTG/package.json` (`node:test` rodando por `tsx`),
   banco de teste próprio (nome distinto do de desenvolvimento, criado/limpo pelo arranjo, com
   `synchronize` ligado), e helpers em `MTG/test/` para subir o `app` do `src/app.ts`, criar conta
   com PIN já definido e obter o token. O PIN temporário sai no console fora de produção — o helper
   grava o hash direto no banco em vez de depender do e-mail.
7. Um teste de fumaça: sobe a API, cria conta, loga, lê `/match`.
8. Acrescentar `.claude/settings.local.json` ao `MTG-ui/.gitignore`.
9. Ensaiar numa **cópia** do banco local: aplicar o SQL duas vezes, `db:check`, retrato antes,
   virada, retrato depois, diff; e-mail inválido; segunda execução.

## Arquivos criados/alterados

- `MTG/db/2026-12-04-playgroups.sql` (novo)
- `MTG/scripts/virada-playgroups.mjs`, `MTG/scripts/snapshot-jogo.mjs` (novos)
- `MTG/scripts/check-schema.mjs`, `MTG/package.json`
- `MTG/test/` (novo: helpers + fumaça)
- `MTG-ui/.gitignore`

## Critérios de aceite

Ver `C1.1`, `C1.2`, `C1.3`, `C1.4`, `C1.5` no `plan.json`.
