# Fase 7 — Playgroup só com você, sem rede e erros

## Objetivo
Com a chave ligada, a Nova partida não tem beco sem saída: convida a mesa, explica a falta de rede e não perde a montagem num erro.

## Passos
1. **Playgroup só com o dono** (a lista de membros tem só ele):
   - no lugar do assento 2, o estado "Só você no <grupo> por enquanto", com Convidar a mesa;
   - o botão leva à gestão do playgroup (`/playgroup`) no convite;
   - Começar desabilitado, com o nome acessível do copy deck.
2. **Sem rede ao abrir** (carga falha com status 0):
   - "Sem conexão" com Tentar de novo;
   - Voltar à mesa quando há `matchId` no celular.
3. **`POST /match` falha:**
   - linha acima do botão ("Sem conexão. Nada foi perdido…" ou "Não foi possível começar a partida. Tente de novo.");
   - os assentos ficam intactos.
4. **Toque duplo:** o `start()` ignora o segundo toque enquanto está iniciando.
5. **Sessão expirada:** aviso com Entrar, que volta a `/play`.
6. **Verificação:** API parada, 500 forçado, usuário QA sozinho num playgroup; prints contra os rascunhos.

## Arquivos
- `src/app/pages/new-match/new-match.ts`, `.html`, `.css`
- `src/app/pages/playgroup/manage/manage.ts` (só se o convite precisar de âncora)

## Critérios
Ver `C7.1` a `C7.4` no `plan.json`.
