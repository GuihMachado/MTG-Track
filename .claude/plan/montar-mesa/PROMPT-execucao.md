Execute o plano `montar-mesa` do MTG Track, fase por fase, até a inspeção humana.

## Onde está tudo
- **Pasta de trabalho:** `D:\Projetos\MTG-track`. Ela contém dois repositórios com remotos próprios:
  - `MTG-ui`: Angular 21 zoneless com signals, SSR/PWA e Vitest;
  - `MTG`: API Express 5 com TypeORM e Postgres.
  - A pasta-mãe é um repositório acidental: nunca commite nem faça push nela.
- **Plano:** `MTG-ui/.claude/plan/montar-mesa/`.
  - `plan.json` é a fonte da verdade.
  - `00-contexto-e-arquitetura.md`: leia inteiro antes de começar.
  - `faseNN-*.md`: leia só o da fase em andamento.
- **Desenho aprovado**, em `MTG-ui/docs/ux/`:
  - `journey-montar-mesa.md`;
  - `states-montar-mesa.md`;
  - `copy-montar-mesa.md`, de onde saem todos os textos;
  - `wireframes-montar-mesa.html`, os rascunhos clicáveis em retrato.
- **Decisões do projeto:** `MTG-ui/docs/decisions.md`. Não contrarie decisões `active`.

## Como executar
1. **Retomar:** retome pela primeira fase com `status` diferente de `done`. Se encontrar uma fase `in-progress`, confira no git o que já foi feito.
2. **Executar cada fase:** marque `in-progress`, siga os passos do arquivo da fase e prove cada critério com evidência de runtime (saída de teste, rede, `psql`, print). O `evidence` registra o que você observou de fato.
3. **Fechar a fase:** todos os critérios `met: true`, fase `done`, commit na master do repositório certo com o código e o `plan.json`, e push.
   - A API da fase 3 também é pushada, porque não há SQL. Depois, confira de fora que o Render publicou: a rota sem login responde 401, não 404.
4. **Decisões:** as de `source: "human"` são fixas. Uma decisão nova vai para o `decisions` do `plan.json` ou para `docs/decisions.md`. Nunca decida em silêncio.
5. **Critérios visuais:**
   1. salve o print em `pr/images/`;
   2. compare com a tela correspondente dos rascunhos;
   3. peça o veredito, por escrito, a um sub-agent de contexto limpo;
   4. faça no máximo 2 rodadas de correção;
   5. o resto vai para o `H.2`.
   - Nenhuma fase para esperando Guilherme.
6. **Fase `revisao`:** um sub-agent de contexto limpo roda `pr-review-guiado --as-phase` sobre os diffs.
7. **Fase `inspecao-humana`:** prepare o roll-up do `H.1`, marque `awaiting-human` e pare. Não faça a virada.

## Ambiente local
- **Servidores:** `MTG-track/.claude/launch.json` tem `mtg-api` (porta 3000) e `mtg-ui-ds` (porta 4300). Use preview_start, nunca Bash, para subir servidor.
- **Usuários de QA:** `qa0..4@local.test` (ids 90–94) no `mtg_db`. Entre por JWT assinado com o `JWT_SECRET` do `.env` da API (payload `{ id }`) gravado no `localStorage`. Nunca digite senha ou PIN.
- **Testes do front:** `ng test` trava com `ng serve` rodando. Pare o preview e redirecione a saída para um arquivo.
- **Aba escondida:** a navegação trava (View Transitions). Mostre o painel ou use `document.startViewTransition = undefined`.
- **Armadilhas já conhecidas:**
  - estado alterado dentro de `subscribe` precisa ser signal;
  - tema claro em CSS de componente usa `:host-context(.light)`;
  - os endpoints de partida respondem erro de negócio com 400 e `{ message }`.

## Nunca
- Rodar SQL em produção, logar na conta de produção de Guilherme, ou digitar senha ou PIN.
- Mudar `montarMesa` para `true` em `environment.prod.ts`. Isso faz parte da virada (`H.4`).
- Commitar `MTG/qa-fase1.ts`.
- Criar branch ou PR: o fluxo é direto na master.

## Relatório final
Ao parar na inspeção humana, informe:
- as fases feitas, com os commits de cada repositório;
- os resíduos que foram para o `H.2`;
- as decisões novas;
- o roteiro da virada do `H.4`.
