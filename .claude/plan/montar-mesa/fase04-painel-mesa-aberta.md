# Fase 4 — Painel: cartão da mesa aberta

## Objetivo
Com a chave ligada, a mesa aberta fica no topo do painel, com Voltar à mesa.

## Passos
1. **Função pura `openTables(matches, pendingId, localSnapshot)`**, com spec. Ela devolve a mais recente e o número das outras. Monta o cartão a partir do `match-snapshot` + `match-seats` quando o `matchId` do celular existe.
2. **`dashboard.ts`/`.html` com a chave ligada:**
   - o cartão acima do deck da vez;
   - comandantes curtos (até 14 caracteres, no máximo 6);
   - "4 jogadores · há 35 min", no formato do Content Model;
   - Voltar à mesa reusa o `resume()` de `match-card`;
   - "Mais N mesas abertas" leva a `/matchs`.
3. **Mesa do celular encerrada em outro celular:**
   - aviso "A mesa de 4 jogadores foi encerrada em outro celular.";
   - limpar as chaves da mesa (como `clearMatchKeys`).
4. **Fila e rede:**
   - a partida de `finish-pendente` não ganha o cartão;
   - sem rede, o cartão do celular fica e abre a mesa.
5. **Textos:** "Voltar para a mesa" em `match-detail.html` passa a "Voltar à mesa". A linha da lista mantém "Em andamento", e o botão âmbar da linha sai com a chave ligada.
6. **Verificação:**
   - prints contra os rascunhos (Painel com mesa aberta, Mais de uma, Encerrada em outro celular);
   - `PerformanceObserver` de layout-shift;
   - `read_page`.

## Arquivos
- `src/app/pages/dashboard/dashboard.ts`, `.html`, `.css`
- `src/app/pages/dashboard/open-tables.ts` (novo) + spec
- `src/app/shared/match-card/match-card.component.*`
- `src/app/pages/matches/match-detail/match-detail.html`

## Critérios
Ver `C4.1` a `C4.6` no `plan.json`.
