# Fase 3 — API: modelo, chave e rotas de playgroup

Repo: `MTG`. **Pré-condição: `C2.G2` fechado** (schema de preparação em produção).

## Objetivo

Colocar no ar, atrás da chave, as entidades e as rotas básicas de playgroup: criar, listar, detalhe
e renomear.

## Passos

1. `MTG/src/config/playgroups.ts`: `isPlaygroupsEnforced()` lendo `PLAYGROUPS_ENFORCED` na hora do
   uso (mesmo motivo do `getJwtSecret` em `config/jwt.ts`: o dotenv roda depois dos imports).
2. Entidades `MTG/src/models/playgroup.ts` e `playgroup-member.ts` (uuid, `Relation<>` para evitar
   o import circular do build ESM, como em `match.ts`). Relação `playgroup` anulável em
   `models/match.ts` e `models/house-rules.ts`. Registrar em `data-source.ts`.
3. `PlaygroupError` com status e `code`, no molde do `AuthError` de `services/auth-service.ts`.
4. `MTG/src/services/playgroup-service.ts`:
   - `listFor(userId)` → playgroups da conta com o papel e a contagem de membros;
   - `create(userId, name)` → valida 3 a 40 caracteres após `trim`, cria playgroup + vínculo de
     dono na mesma transação, gera o token de convite (aleatório criptográfico, seguro para URL);
   - `detail(userId, id)` → nome, papel de quem pede, membros (id, nome, avatar, papel) e o token;
   - `rename(userId, id, name)` → dono ou admin.
   Um helper único `membershipOf(userId, playgroupId)` — as fases 4 e 5 o reusam.
5. Controller e `MTG/src/routers/playgroup-router.ts`: `GET /`, `POST /`, `GET /:id`,
   `PATCH /:id`. Montar em `app.ts` com `authenticate`. `GET /` responde
   `{ enforced, playgroups }`.
6. Chave desligada: `GET /` devolve `{ enforced: false, playgroups: [] }`; as demais são recusadas.
7. Testes em `MTG/test/` para cada critério, com a chave ligada e desligada.
8. Tirar o retrato com a chave desligada e comparar com o de referência da fase 1.

## Arquivos criados/alterados

- `MTG/src/config/playgroups.ts`, `MTG/src/models/playgroup.ts`,
  `MTG/src/models/playgroup-member.ts`, `MTG/src/services/playgroup-service.ts`,
  `MTG/src/controllers/playgroup-controller.ts`, `MTG/src/routers/playgroup-router.ts` (novos)
- `MTG/src/models/match.ts`, `MTG/src/models/house-rules.ts`, `MTG/src/data-source.ts`,
  `MTG/src/app.ts`
- `MTG/test/playgroups.test.ts` (novo)

## Critérios de aceite

Ver `C3.1`, `C3.2`, `C3.3`, `C3.4`, `C3.5` no `plan.json`.
