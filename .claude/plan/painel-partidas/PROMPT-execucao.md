Execute o plano `painel-partidas` do MTG Track, fase por fase, até a inspeção humana.

## Onde está tudo
- **Pasta de trabalho:** `D:\Projetos\MTG-track`. Ela contém dois repositórios, cada um com o seu remoto:
  - `MTG-ui`: Angular 21 zoneless com signals, SSR/PWA e Vitest;
  - `MTG`: API Express 5 com TypeORM e Postgres.
  - A pasta-mãe é um repositório acidental: nunca commite nem faça push nela.
- **Plano:** `MTG-ui/.claude/plan/painel-partidas/`.
  - `plan.json` é a fonte da verdade.
  - Leia `00-contexto-e-arquitetura.md` inteiro antes de começar.
  - Dos arquivos `faseNN-*.md`, leia só o da fase em andamento.
- **Desenho aprovado:**
  - `MTG-ui/docs/ux/painel-partidas-colecao.md`, com as cinco mudanças, os estados e a tabela **Textos**, de onde sai todo texto novo;
  - `MTG-ui/docs/ux/wireframes-painel-partidas-colecao.html`, com os rascunhos em retrato.
- **Decisões do projeto:** `MTG-ui/docs/decisions.md`. Não contrarie as decisões `active`.

## Como executar
1. **Retomar:** comece pela primeira fase com `status` diferente de `done`. Se encontrar uma fase `in-progress`, confira no git o que já foi feito.
2. **Executar cada fase:**
   - marque a fase `in-progress`;
   - siga os passos do arquivo da fase;
   - prove cada critério com evidência de runtime (saída de teste, rede, `psql`, `getComputedStyle` ou print);
   - registre no `evidence` o que você observou de fato.
3. **Fechar a fase:**
   - todos os critérios com `met: true` e a fase `done`;
   - commit na master do repositório certo, com o código e o `plan.json`;
   - push.
4. **Ordem de publicação:**
   - A API (fase 2) vai primeiro. Ela não tem SQL e é compatível com as versões atuais do app.
   - Confira de fora que o Render publicou: a rota sem login responde 401, e não 404.
   - As fases 3, 5 e 7 ficam fora da chave e vão para produção a cada push. A fase 3 só sobe depois que o Render publicar a API.
5. **Decisões:**
   - As de `source: "human"` são fixas.
   - Uma decisão nova vai para o `decisions` do `plan.json` ou para `docs/decisions.md`. Nunca decida em silêncio.
6. **Critérios visuais:**
   1. salve o print em `pr/images/`, em 375x812;
   2. compare com a tela correspondente dos rascunhos;
   3. peça o veredito, por escrito, a um sub-agent de contexto limpo;
   4. faça no máximo 2 rodadas de correção;
   5. o que sobrar vai para `residuos` e para o `H.2`.
   - Nenhuma fase fica parada esperando Guilherme.
7. **Fase `revisao`:** um sub-agent de contexto limpo roda `pr-review-guiado --as-phase` sobre o diff dos dois repositórios.
8. **Fase `inspecao-humana`:**
   - prepare `pr/h1-rollup.md`;
   - marque a fase `awaiting-human`;
   - pare. Não faça a virada.

## Ambiente local
- **Servidores:** `MTG-track/.claude/launch.json` tem `mtg-api` (porta 3000) e `mtg-ui-ds` (porta 4300). Use `preview_start`, nunca Bash.
  - O `ng serve` às vezes escuta só em `[::1]`. Se `localhost` recusar, use `http://[::1]:4300`.
- **Usuários de QA:** `qa0..4@local.test` (ids 90–94) no `mtg_db`.
  - Entre por um JWT assinado com o `JWT_SECRET` do `.env` da API (payload `{ id }`), gravado no `localStorage`. Nunca digite senha ou PIN.
  - Para ter 45+ partidas, uma coleção grande e um nome com emoji, crie os dados no banco local e anote como fez.
- **Testes:**
  - Front: `ng test` trava com `ng serve` rodando. Pare o preview e redirecione a saída para um arquivo.
  - API: `npm test` no `MTG`.
- **Aba escondida:** a navegação trava (View Transitions). Mostre o painel ou use `document.startViewTransition = undefined`.
- **Armadilhas conhecidas:**
  - estado alterado dentro de `subscribe` precisa ser signal;
  - tema claro em CSS de componente usa `:host-context(.light)`;
  - os endpoints de partida devolvem erro de negócio como 400 com `{ message }`;
  - o retângulo de foco do navegador não pode voltar;
  - o bundle inicial já esteve no teto.

## Nunca
- Rodar SQL em produção, logar na conta de produção de Guilherme, ou digitar senha ou PIN.
- Mudar `painelPartidas` para `true` em `environment.prod.ts`. Isso faz parte da virada (`H.4`).
- Mudar o formato da resposta de `GET /match/user/:userId`. Ela continua sendo uma lista.
- Mexer nos resíduos #44–61 ou no Primeiro turno.
- Commitar `MTG/qa-fase1.ts`.
- Criar branch ou PR: o fluxo é direto na master.

## Relatório final
Ao parar na inspeção humana, informe:
- as fases feitas, com os commits de cada repositório;
- o tamanho das respostas e os tempos antes e depois (Painel, Partidas, Coleção);
- os resíduos que foram para o `H.2`;
- as decisões novas;
- o roteiro da virada do `H.4`.
