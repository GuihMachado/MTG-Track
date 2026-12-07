# Fase 7 — Encerrar no assento

## Objetivo
Com a chave ligada, o encerramento acontece nos assentos, sem vencedor marcado, e também fecha sem vencedor.

## Passos
1. **Estado da mesa `encerrando`:**
   - a mesa escurece;
   - cada assento no jogo mostra "Venceu?";
   - o assento fora fica escuro e sem botão;
   - o centro mostra "Quem venceu?", "Fechar sem vencedor" e "Voltar à partida".
   - Não usar `playersByLife()[0]` como pré-seleção.
2. **Tocar num assento:**
   - a confirmação aparece dentro dele, virada para quem está sentado;
   - "Confirmar vitória" chama `finishMatch` com `winnerId`;
   - "Outro assento" troca a escolha.
3. **Fechar sem vencedor:** a confirmação no centro chama `finishMatch` sem `winnerId`.
4. **Enviando:** "Encerrando…" no botão e segundo toque bloqueado.
5. **Sucesso:**
   - coroação, como hoje (`crownedSeatId`);
   - painel com o aviso do copy deck;
   - `clearMatchKeys`.
6. **Medição:** `partida_encerrada` com `resultado`. Conferir `ux-events.ts` e a lista de propriedades aceitas pela API em `POST /events`.
7. **Chave desligada:** o diálogo atual continua.

## Arquivos
- `src/app/pages/match/match.ts`, `match.html`, `match.css`
- `life-grid/*`, para o estado escuro e a confirmação no assento
- `src/app/services/match-service.ts`
- `src/app/shared/analytics/ux-events.ts`

## Critérios
Ver `C7.1` a `C7.4` no `plan.json`.
