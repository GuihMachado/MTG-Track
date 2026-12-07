# Mesa centrada no assento — contexto e arquitetura

## Context
No teste da rodada 1, a mesa travou nas mesmas frentes:
- o grupo confirmou o vencedor que vinha marcado sem conferir;
- a mesa não conseguia sair sem vencedor;
- marcaram veneno no contador errado;
- o dano de comandante falhou nas quatro frentes;
- os assentos não se liam de longe.

A Fase 3 do roteiro desenhou a resposta, aprovada por Guilherme em 2026-12-07:
- cada jogador registra no próprio assento a vida, os contadores (deslize na direção do jogador) e o dano de comandante (deslize de lado);
- o encerramento escolhe o vencedor tocando no assento, ou fecha sem vencedor;
- o menu da mesa fica só com o que é da mesa inteira;
- a mesa funciona sem rede.

Entradas, que este plano não repete:
- [brief](../../../docs/ux/brief-mesa-assento.md)
- [fluxo](../../../docs/ux/journey-mesa-assento.md)
- [estados](../../../docs/ux/states-mesa-assento.md)
- [textos](../../../docs/ux/copy-mesa-assento.md)
- [rascunhos aprovados](../../../docs/ux/wireframes-mesa-assento.html)
- decisões de 2026-12-07 em [docs/decisions.md](../../../docs/decisions.md)

Resultado esperado: com a chave ligada, uma partida real se joga e se encerra pelos assentos, com ou sem vencedor e com ou sem rede. Com a chave desligada, produção segue como hoje, exceto a correção de abrir a mesa sem rede.

## Decisões travadas
Espelham o `decisions` do `plan.json` (append-only):
- **Chave no front** (Guilherme):
  - desligada em produção e ligada em desenvolvimento;
  - `?mesa=nova` liga e `?mesa=antiga` desliga, só no aparelho, guardado no `localStorage`;
  - a virada troca o padrão no código.
- **Toque esquerda −1, direita +1** (Guilherme): de quem está sentado, em todos os modos, como a mesa de hoje.
- **`closed_at` define partida encerrada** (inferida, escopo de projeto):
  - `closed_at` nulo = aberta;
  - vencedor nulo com `closed_at` = fechada sem vencedor, fora do ranking e das estatísticas, presente no histórico.
- **`PATCH /finish` repetível** (inferida, escopo de projeto): o mesmo resultado responde 200, e um resultado diferente do gravado responde 400 com o resultado gravado.
- **Toque ao soltar, separado do deslize** (Guilherme pediu cuidado redobrado):
  - o ajuste por toque sai ao soltar, só se o dedo não passou da folga de toque (10 px);
  - segurar só arma dentro da folga;
  - deslize exige 36 px no eixo dominante;
  - entre a folga e o limiar, nada acontece.
  - Vale para vida, contador e os botões − e + do dano de comandante, que ficam na área do deslize de lado.
- **Abrir sem rede corrigido fora da chave** (inferida): hoje o app apaga a mesa do celular quando abre sem rede.
- **Mesa já deitada** (inferida): a grade atual de 2 colunas giradas ±90° é a mesa dos rascunhos; não há layout novo.

Decisões do ledger que este plano honra:
- fluxo direto na master;
- SQL de produção rodado por Guilherme antes do push da API;
- erros de negócio da partida como 400;
- front zoneless com signals;
- `:host-context(.light)` no tema claro.

**Forks emergentes:** decisão que surgir na execução é registrada, nunca tomada em silêncio:
- se for local, no `decisions` do `plan.json`, com `source: "inferred"` e o motivo;
- se for de projeto, também em `docs/decisions.md`.

## Relevant Files
**Front (MTG-ui):**
- `src/app/pages/match/match.ts`, `match.html`, `match.css`: carga, `restoreTable`, `saveTable`, `confirmFinish`, `clearMatchKeys`, diálogo de encerrar.
- `src/app/pages/match/life-grid/life-grid.ts`, `.html`, `.css`: `onPointerDown`/`onPointerUp`, `modes`, `setKind`.
- `src/app/pages/match/life-grid/seat-counters.ts`: `SWIPE_THRESHOLD`, `swipeTowardPlayer`, `cycleCounter`, `SEAT_COUNTER_ORDER`.
- `src/app/pages/match/life-grid/float-deltas.ts`: `FLOAT_WINDOW_MS = 2500`.
- `src/app/pages/match/life-grid/grid-layout.ts`: orientação e `minusZone`/`plusZone`.
- `src/app/pages/match/commander-damage.ts`: `applyCommanderDamage`, `COMMANDER_LETHAL`, `shortCommander`.
- `src/app/pages/match/counters.ts`
- `src/app/pages/match/table-state.ts`: `AUTOSAVE_MS`, `toTableState`.
- `src/app/pages/match/radial-menu/radial-menu.ts`: fatias (o `.css`/`.html` têm alteração local de Guilherme e não vão para commit).
- `src/app/services/match-service.ts`: `finishMatch`, `saveTable`.
- `src/app/shared/analytics/analytics.service.ts`, `ux-events.ts`
- Telas que tratam "aberta = sem vencedor":
  - `src/app/pages/dashboard/dashboard.ts`
  - `src/app/pages/matches/matches.ts`
  - `src/app/pages/matches/match-detail/match-detail-view.ts`, `match-detail.html`
  - `src/app/pages/stats/stats.ts`
  - `src/app/shared/deck-stats.ts`
  - `src/app/shared/match-card/match-card.component.ts`
- `src/app/app.routes.ts`: `stayAtTable`.
- `src/environments/environment.ts`, `environment.prod.ts`

**API (MTG):**
- `src/models/match.ts`: `winner`, `isFun`, `tableState`.
- `src/services/match-service.ts`: `getRanking`, `getUserStats`, `getTotal`, `finishMatch`, `saveTable`.
- `src/controllers/match-controller.ts`
- `src/interfaces/match-interface.ts`: `FinishMatch`.
- `db/`: SQL de produção, um arquivo por mudança.
- `scripts/check-schema.mjs`: `npm run db:check`.
- `test/*.test.ts`, `test/helpers.ts`: `npm test`.

## Arquitetura alvo
**Chave:**
- um serviço pequeno (`mesa-assento.flag.ts` em `src/app/pages/match/`) com um signal;
- lê `?mesa=` uma vez ao abrir a mesa e grava no `localStorage`;
- o padrão vem do `environment`.

`life-grid` e `radial-menu` ramificam o comportamento pela chave. A mesa de hoje continua no código até a virada.

**Gestos:** uma função pura nova decide o eixo, seguindo o padrão de `swipeTowardPlayer`:
- o eixo do jogador cicla contadores, com vida no ciclo;
- o eixo lateral cicla comandantes de origem, na ordem da mesa e sem assentos fora.

O modo de cada assento continua em `modes`. Um temporizador por assento devolve à vida após 8 s.

**Toque e deslize no mesmo lugar:** uma máquina de gesto pura (`seat-gesture.ts`, ao lado de `seat-counters.ts`) recebe a sequência de ponteiro (início, movimentos, fim, tempo) e devolve uma destas saídas: toque −, toque +, segurar (passos), troca de modo, ou nada.
- **Folga de toque:** 10 px.
- **Limiar de deslize:** 36 px no eixo dominante.
- **Movimento entre a folga e o limiar:** cancela o toque e o segurar sem trocar o modo.
- **Botões − e +:** do modo de comandante são zonas da mesma máquina, não botões que consomem o ponteiro. Assim o deslize de lado que começa em cima deles continua funcionando.
- **Ponteiro por assento:** a máquina é por `pointerId`, então dois dedos em assentos diferentes não se afetam.
- **Gesto do sistema:** o assento usa `touch-action: none` para o navegador não rolar nem voltar.

**Segurar:**
- `pointerdown` arma um timer de 450 ms e depois um de 600 ms;
- cada passo aplica ±5 e chama `navigator.vibrate` onde existir;
- `pointerup`, `pointercancel` ou um movimento acima do limiar de deslize cancelam.

**Variação:**
- `FLOAT_WINDOW_MS` passa a 6000 com a chave ligada;
- a variação guarda o valor anterior ao total, para desfazer com um toque.

**Dano de comandante:**
- usa `applyCommanderDamage`, com dano e vida no mesmo ajuste;
- − e + ficam nas zonas esquerda e direita.

**API:**
- coluna `closed_at timestamptz` nula;
- `finishMatch` aceita `winnerId` nulo, grava `closed_at` e trata repetição e conflito;
- ranking e estatísticas filtram vencedor não nulo, como hoje;
- "aberta" passa a ser `closed_at` nulo onde a API e o front decidem se a partida está em andamento.

**Sem rede:**
- **Abrir a mesa:** usa a mesa guardada quando o `GET` falha por rede. Só limpa as chaves quando a API diz que a partida não existe ou já foi encerrada.
- **Encerramento:** vai para uma fila no `localStorage` (`finish-pendente`) e é reenviado no evento `online`, ao abrir o app e depois do login.
- **Painel:** mostra "Enviando" para o item pendente.

## Regras de execução
- **Uma fase só fecha com commit e push**, quando as quatro condições valem:
  1. todos os critérios estão `met: true`, com `evidence` do output real observado (presença de código não prova comportamento);
  2. a fase está `status: "done"`;
  3. um commit na master contém o código e o `plan.json`;
  4. esse commit foi pushado.
- **Mensagens de commit** no padrão do projeto, terminando com a atribuição pedida pela sessão.
- **Veredito visual é do agente:**
  - o critério `visual: true` fecha na fase, com o print em `pr/images/` e a tela dos rascunhos contra a qual foi comparado;
  - a frase do veredito é escrita, de preferência por sub-agent de contexto limpo;
  - divergência real dá no máximo 2 rodadas de correção;
  - o resto fecha com o resíduo declarado e escalado ao `H.2`;
  - nenhuma fase para esperando Guilherme.
- **SQL em produção:** a fase 2 cria o SQL em `MTG/db/`. O push da API que depende dele só acontece depois de Guilherme rodar o SQL em produção e `npm run db:check`. Até lá, os commits da API ficam locais, e o `H.4` registra a virada.
- **Testes do front:** `ng test` trava com `ng serve` rodando. Pare o preview antes.
- **QA local:**
  - usuários `qa0..4@local.test`;
  - API em `:3000`;
  - front em `:4300` (preview `mtg-ui-ds`).
- **Não commitar:**
  - `MTG/qa-fase1.ts` (já está no `.git/info/exclude` da API).
- **Rosca em holograma:** já está commitada (`ead7b0f`); a fase 6 a preserva.

## Riscos
- **Deslize de lado perto da borda da tela** pode virar o voltar do navegador. O deslize só conta se começar dentro do assento, e o `touch-action` do assento precisa barrar o gesto do sistema.
- **Toque e deslize no mesmo assento (risco principal).** As zonas − e + ocupam as laterais, onde o deslize de lado começa. Os erros a evitar:
  - −1/+1 aplicado no começo de um deslize;
  - troca de modo num toque com tremida;
  - segurar disparando durante um arraste;
  - um dedo atrapalhando outro assento.
  - Coberto por C4.9, C4.10, C4.11 e C5.5, e conferido no celular real em H.T antes da virada. Folga e limiar são ajustáveis se o teste real pedir.
- **A fila de encerramento** pode reenviar depois que outro celular encerrou. O 400 com o resultado gravado leva ao estado "Encerramento recusado".
- **Partidas antigas sem `closed_at`:** o SQL preenche `closed_at = matchDate` nas que têm vencedor. Sem isso, viram abertas.
- **Contraste da arte de fundo:** a etapa visual (Fase 5 do roteiro) resolve. Aqui basta uma camada escura que garanta a leitura do número.

## Global Validation
Ver `globalValidation` no `plan.json`.

## Pré-condições do descarte do plano
- **Pasta do plano:** `.claude/plan/` é rastreada no git do MTG-ui.
- **Sem limpeza automática:**
  - não há `.github/workflows` nem PR, e o fluxo é direto na master;
  - a pasta do plano é removida à mão no `H.6`, depois da virada;
  - ela continua recuperável por `git log --diff-filter=D -- .claude/plan/`.
- **Sem `CLAUDE.md`:** o MTG-ui não tem um. O trecho sugerido para apontar os planos e o ledger foi entregue a Guilherme no fim do planejamento.
