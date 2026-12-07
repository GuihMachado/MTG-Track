Execute o plano `mesa-assento` do MTG Track, fase por fase, até a inspeção humana.

## Onde está tudo
- **Pasta de trabalho:** `D:\Projetos\MTG-track`. Ela contém dois repositórios com remotos próprios:
  - `MTG-ui`: Angular 21 zoneless com signals, SSR/PWA e Vitest;
  - `MTG`: API Express 5 com TypeORM e Postgres.
  - A pasta-mãe é um repositório acidental: nunca commite nem faça push nela.
- **Plano:** `MTG-ui/.claude/plan/mesa-assento/`.
  - `plan.json` é a fonte da verdade (fases, critérios, decisões e estado).
  - `00-contexto-e-arquitetura.md` traz o porquê, a arquitetura alvo, as regras de execução e os riscos. Leia inteiro antes de começar.
  - `faseNN-*.md` traz os passos de cada fase. Leia só o da fase em andamento.
- **Desenho aprovado** (fonte da verdade do produto e do visual), em `MTG-ui/docs/ux/`:
  - `journey-mesa-assento.md`;
  - `states-mesa-assento.md`;
  - `copy-mesa-assento.md`, de onde saem todos os textos da interface;
  - `wireframes-mesa-assento.html`, os rascunhos clicáveis em paisagem 812×375.
- **Decisões do projeto:** `MTG-ui/docs/decisions.md`. Não contrarie decisões `active`.
- **Também vale ler:** `MTG-ui/PRODUCT.md` e `MTG-ui/DESIGN.md`.

## Como executar
1. **Retomar:** leia o `plan.json` e retome pela primeira fase com `status` diferente de `done`. Se encontrar uma fase `in-progress`, confira no git o que já foi feito antes de continuar.
2. **Executar cada fase:**
   1. marque a fase como `in-progress`;
   2. siga os passos do arquivo da fase;
   3. prove cada critério com evidência de runtime: saída de teste, log, resposta HTTP ou print. O `evidence` registra o que você observou de fato, nunca a presença de código.
3. **Fechar a fase:**
   1. todos os critérios `met: true`;
   2. a fase `status: "done"`;
   3. commit na master do repositório certo, com o código e o `plan.json` juntos e no padrão de mensagem do projeto;
   4. push.
   - **Exceção da API:** os commits do `MTG` ficam locais até Guilherme rodar o SQL de `closed_at` em produção (`H.4`). Não faça push do `MTG`.
4. **Decisões:** as de `source: "human"` são fixas. Uma decisão nova que surgir durante uma fase vai para o `decisions` do `plan.json`, ou para `docs/decisions.md` se valer para o projeto. Nunca decida em silêncio.
5. **Critérios visuais:**
   1. salve o print em `MTG-ui/.claude/plan/mesa-assento/pr/images/`;
   2. compare com a tela correspondente dos rascunhos;
   3. peça o veredito, por escrito, a um sub-agent de contexto limpo;
   4. se houver divergência real, faça no máximo 2 rodadas de correção;
   5. o que sobrar fecha com o resíduo declarado e vai para o `H.2`.
   - Nenhuma fase de feature para esperando Guilherme.
6. **Fase `revisao`:** abra um sub-agent de contexto limpo, nunca você mesmo. Ele roda `pr-review-guiado --as-phase` sobre os diffs da feature nos dois repositórios. Siga o ciclo de correção descrito no arquivo da fase.
7. **Fase `inspecao-humana`:**
   1. prepare o roll-up do `H.1`, item por item, com print e rascunho correspondente;
   2. marque a fase `awaiting-human`;
   3. pare e entregue o relatório. Não faça a virada.

## Cuidado redobrado: toque e deslize no mesmo lugar
O − e o + (vida, contador e dano de comandante) ficam dentro da área do deslize lateral que troca o modo do assento. As duas coisas precisam funcionar sem conflito, então uma única máquina de gesto pura (`life-grid/seat-gesture.ts`) decide:
- **toque:** vale ao soltar e só dentro da folga de 10 px;
- **deslize:** a partir de 36 px no eixo dominante;
- **entre os dois:** nada acontece;
- **segurar:** só conta parado; arrastar interrompe e não troca o modo;
- **dois dedos:** um estado por `pointerId`.

Os critérios `C4.9`, `C4.10`, `C4.11` e `C5.5` não fecham sem:
- spec cobrindo as quatro orientações do assento;
- `PointerEvent` com `pointerType: "touch"` disparado no navegador, inclusive com dois ponteiros simultâneos.

## Ambiente local e verificação
- **Servidores:** `MTG-track/.claude/launch.json` tem `mtg-api` (porta 3000) e `mtg-ui-ds` (porta 4300). Use preview_start, nunca Bash, para subir servidor.
- **Usuários de QA:** `qa0..4@local.test` (ids 90–94) no banco local `mtg_db`. Entre por JWT assinado com o `JWT_SECRET` do `.env` da API (payload `{ id }`) gravado no `localStorage`. Nunca digite senha ou PIN.
- **Testes do front:** `ng test` trava com `ng serve` rodando. Pare o preview antes e redirecione a saída para um arquivo.
- **Aba escondida:** a navegação do router trava (View Transitions). Mostre o painel ou use `document.startViewTransition = undefined`.
- **Testes da API:** `npm test`; o schema se confere com `npm run db:check`.
- **SQL de `closed_at`:** rode só no banco local. `synchronize` não altera coluna existente.
- **Armadilhas já conhecidas:**
  - estado alterado dentro de `subscribe` precisa ser signal (o front é zoneless);
  - tema claro em CSS de componente usa `:host-context(.light)`;
  - os endpoints de partida respondem erro de negócio com 400 e `{ message }`.

## Nunca
- Rodar SQL em produção, logar na conta de produção de Guilherme, ou digitar senha ou PIN.
- Fazer push do repositório `MTG` (API).
- Commitar `MTG/qa-fase1.ts`.
- Mudar `mesaAssento` para `true` em `environment.prod.ts`. Isso faz parte da virada (`H.4`).
- Criar branch ou PR: o fluxo é direto na master.

## Relatório final
Ao parar na inspeção humana, informe:
- as fases feitas, com os commits de cada repositório;
- os commits da API que ficaram sem push;
- os resíduos que foram para o `H.2`;
- as decisões novas;
- o passo a passo do `H.T`, o teste no celular real com `?mesa=nova`;
- o roteiro da virada do `H.4`.
