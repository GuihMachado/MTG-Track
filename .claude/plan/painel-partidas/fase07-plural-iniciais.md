# Fase 7 — Plural e iniciais (fora da chave)

## Objetivo
Implementar a mudança 3 de `docs/ux/painel-partidas-colecao.md`. Ela vale para todos, porque corrige um defeito.

## Passos
1. **Ranking:** trocar "{{ n }} jogos" por "1 jogo" ou "N jogos", no pódio e na lista.
2. **Varredura de plurais:** procurar nos templates números seguidos de substantivo fixo no plural e corrigir. Listar no `evidence` o que foi corrigido.
3. **`firstGrapheme`:** criar `firstGrapheme(nome)` em `src/app/shared/initials.ts`.
   - Usa `Intl.Segmenter` e, se não houver, cai para `Array.from`.
   - Põe a letra em maiúscula; o emoji fica como está.
   - Nome vazio devolve "?".
   - Escrever o spec.
4. **Usar `firstGrapheme` nos seis lugares de nome de pessoa** que hoje usam `charAt(0)`, listados no `00-contexto`.
5. Conferir com um usuário QA renomeado "🐉 Teste" no banco local.

## Arquivos
- `src/app/pages/ranking/ranking.html` (e o que a varredura encontrar)
- `src/app/shared/initials.ts` (novo) + spec
- `shared/profile/profile.service.ts`, `pages/profile/profile.ts`, `shared/playgroup/playgroup-choice.ts`, `pages/new-match/new-match.ts`, `pages/new-match/quick-deck-sheet/quick-deck-sheet.ts`, `pages/stats/matchups/matchups.ts`

## Critérios
Ver `C7.1` e `C7.2` no `plan.json`.
