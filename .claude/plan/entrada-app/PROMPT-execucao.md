Execute o plano `entrada-app` do MTG Track, fase por fase, até a inspeção humana.

## Onde está tudo
- **Pasta de trabalho:** `D:\Projetos\MTG-track`.
  - O repositório deste plano é o `MTG-ui`: Angular 21 zoneless com signals, SSR/PWA e Vitest.
  - O plano não mexe na API (`MTG`).
  - A pasta-mãe é um repositório acidental. Nunca commite nem faça push nela.
- **Plano:** `MTG-ui/.claude/plan/entrada-app/`.
  - `plan.json` é a fonte da verdade.
  - `00-contexto-e-arquitetura.md`: leia inteiro antes de começar.
  - `faseNN-*.md`: leia só o da fase em andamento.
- **Desenho aprovado:**
  - `MTG-ui/docs/ux/entrada-app.md`: as seis mudanças, os estados e a tabela **Textos**, de onde sai todo texto novo.
  - `MTG-ui/docs/ux/wireframes-entrada-app.html`: os rascunhos, em retrato.
- **Decisões do projeto:** `MTG-ui/docs/decisions.md`. Não contrarie as decisões `active`. Valem em especial:
  - as confirmações ficam no aviso;
  - não há cuidado específico com leitor de tela;
  - não há puxar-para-atualizar.

## Como executar
1. **Retomar:** comece pela primeira fase com `status` diferente de `done`. Se encontrar uma fase `in-progress`, confira no git o que já foi feito.
2. **Executar cada fase:**
   - marque a fase `in-progress`;
   - siga os passos do arquivo da fase;
   - prove cada critério com evidência de runtime, como saída de teste, rede, `getComputedStyle`, Lighthouse, PerformanceObserver ou print;
   - registre no `evidence` o que você observou de fato.
3. **Fechar a fase:**
   - todos os critérios com `met: true`;
   - fase `done`;
   - commit na master do MTG-ui, com o código e o `plan.json`;
   - push.
   - As fases 2 e 3 ficam fora da chave e valem para todos assim que vão para a master. Depois do push, confira a Vercel.
4. **Decisões:** as de `source: "human"` são fixas. Toda decisão nova vai para o `decisions` do `plan.json` ou para `docs/decisions.md`. Nunca decida em silêncio.
5. **Critérios visuais:**
   1. salve o print em `pr/images/`, em 375x812;
   2. compare com a tela correspondente dos rascunhos;
   3. peça o veredito por escrito a um sub-agent de contexto limpo;
   4. faça no máximo 2 rodadas de correção;
   5. o que sobrar vai para `residuos` e para o `H.2`.
   - Nenhuma fase para esperando Guilherme.
6. **Fase `revisao`:** um sub-agent de contexto limpo roda `pr-review-guiado --as-phase` sobre o diff.
7. **Fase `inspecao-humana`:**
   - prepare `pr/h1-rollup.md`;
   - marque a fase `awaiting-human`;
   - pare. Não faça a virada.

## Ambiente local
- **Servidores:**
  - `MTG-track/.claude/launch.json` tem `mtg-api` (porta 3000) e `mtg-ui-ds` (porta 4300).
  - Para subir servidor, use `preview_start`, nunca Bash.
  - Para o build de produção, sirva o `dist` localmente, como nos planos anteriores.
- **Usuários de QA:**
  - `qa0..4@local.test` (ids 90–94) no `mtg_db`.
  - Para as telas logadas, entre por um JWT assinado com o `JWT_SECRET` do `.env` da API (payload `{ id }`), gravado no `localStorage`.
  - Nunca digite senha ou PIN de conta real.
  - Na tela de entrada, provoque o PIN recusado com um PIN qualquer numa conta QA. Nunca use a conta de Guilherme.
- **Testes do front:** `ng test` trava com `ng serve` rodando. Pare o preview e redirecione a saída para um arquivo.
- **Aba escondida:** a navegação trava (View Transitions). Mostre o painel ou use `document.startViewTransition = undefined`.
- **Armadilhas conhecidas:**
  - estado alterado dentro de `subscribe` precisa ser signal;
  - tema claro em CSS de componente usa `:host-context(.light)`;
  - o retângulo de foco do navegador não pode voltar (zere o outline e faça o anel com stroke ou box-shadow);
  - o bundle inicial já esteve no teto de 1,5 MB.

## Nunca
- Logar na conta de produção de Guilherme, nem digitar a senha ou o PIN dele.
- Mudar `entradaApp` para `true` em `environment.prod.ts`. Isso é a virada (`H.4`).
- Mexer em `notify.confirm`, no PIN para leitor de tela ou na mesa.
- Criar puxar-para-atualizar.
- Commitar `MTG/qa-fase1.ts`.
- Criar branch ou PR. O fluxo é direto na master.

## Relatório final
Ao parar na inspeção humana, informe:
- as fases feitas, com os commits de cada uma;
- os números de CLS e LCP antes e depois;
- os resíduos que foram para o `H.2`;
- as decisões novas;
- o roteiro da virada do `H.4`.
