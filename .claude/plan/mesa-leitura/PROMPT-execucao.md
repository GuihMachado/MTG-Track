Execute o plano `mesa-leitura` do MTG Track, fase por fase, até a inspeção humana.

## Onde está tudo
- **Pasta de trabalho:** `D:\Projetos\MTG-track`.
  - O repositório deste plano é `MTG-ui`: Angular 21 zoneless com signals, SSR/PWA e Vitest.
  - Este plano não mexe na API (`MTG`).
  - A pasta-mãe é um repositório acidental: nunca commite nem faça push nela.
- **Plano:** `MTG-ui/.claude/plan/mesa-leitura/`.
  - `plan.json` é a fonte da verdade.
  - Leia `00-contexto-e-arquitetura.md` inteiro antes de começar.
  - Leia `faseNN-*.md` só para a fase em andamento.
- **Desenho aprovado:**
  - `MTG-ui/docs/ux/mesa-leitura.md`: as seis mudanças, os estados e a tabela **Textos**, de onde sai todo texto novo;
  - `MTG-ui/docs/ux/wireframes-mesa-leitura.html`: os rascunhos, na horizontal.
- **Decisões do projeto:** `MTG-ui/docs/decisions.md`. Não contrarie as decisões `active`, em especial as quatro de 2026-12-08:
  - sem vez;
  - gestos só no menu;
  - a rosca não vira;
  - sem leitor de tela.

## Como executar
1. **Retomar:** comece pela primeira fase com `status` diferente de `done`. Se achar uma `in-progress`, confira no git o que já foi feito.
2. **Cada fase:**
   - marque a fase como `in-progress`;
   - siga os passos do arquivo da fase;
   - prove cada critério com evidência de runtime: saída de teste, rede, `getComputedStyle`/`getBBox`, `document.activeElement` ou print. O `evidence` registra o que você observou de fato.
3. **Fechar a fase:**
   - todos os critérios `met: true`;
   - fase marcada `done`;
   - commit na master do MTG-ui com o código e o `plan.json`;
   - push.
4. **Decisões:**
   - As de `source: "human"` são fixas.
   - Toda decisão nova vai para o `decisions` do `plan.json` ou para `docs/decisions.md`. Nunca decida em silêncio.
5. **Critérios visuais:**
   1. salve o print em `pr/images/`;
   2. compare com a tela correspondente dos rascunhos;
   3. peça o veredito, por escrito, a um sub-agent de contexto limpo;
   4. faça no máximo 2 rodadas de correção;
   5. o que sobrar vai para `residuos` e para o `H.2`.
   - Nenhuma fase para esperando Guilherme.
6. **Fase `revisao`:** um sub-agent de contexto limpo roda `pr-review-guiado --as-phase` sobre o diff.
7. **Fase `inspecao-humana`:**
   - prepare `pr/h1-rollup.md`;
   - marque a fase como `awaiting-human`;
   - pare. Não faça a virada.

## Ambiente local
- **Servidores:**
  - `MTG-track/.claude/launch.json` tem `mtg-api` (porta 3000) e `mtg-ui-ds` (porta 4300).
  - Use `preview_start` para subir servidor, nunca Bash.
- **Telas:**
  - A mesa é desenhada para o celular na horizontal. Teste em 812x375, ou equivalente, e confira o painel Gestos também em 375x812.
  - Para tela de toque, use a emulação de celular do `resize_window` (preset mobile).
- **Usuários de QA:**
  - `qa0..4@local.test` (ids 90–94) no `mtg_db`.
  - Entre por JWT assinado com o `JWT_SECRET` do `.env` da API (payload `{ id }`) e gravado no `localStorage`.
  - Nunca digite senha ou PIN.
  - Para nome longo, vida 1240 e muitos contadores, ajuste a partida QA pelo `localStorage` (`match-seats`) ou pelo banco local.
- **Testes do front:**
  - `ng test` trava com `ng serve` rodando.
  - Pare o preview e redirecione a saída para um arquivo.
- **Aba escondida:** a navegação trava (View Transitions). Mostre o painel ou use `document.startViewTransition = undefined`.
- **Armadilhas já conhecidas:**
  - estado alterado dentro de `subscribe` precisa ser signal;
  - tema claro em CSS de componente usa `:host-context(.light)`;
  - `var()` em atributo de apresentação do SVG e em timing de keyframe não é confiável;
  - a folha de estilo da `life-grid` está perto do teto de orçamento por componente.

## Nunca
- Logar na conta de produção de Guilherme, nem digitar senha ou PIN.
- Mudar `mesaLeitura` para `true` em `environment.prod.ts`: isso é a virada (`H.4`).
- Criar região viva nova (`aria-live`, `role=status`) na mesa.
- Fazer a rosca ou os painéis girarem para quem tocou.
- Abrir o painel Gestos sozinho.
- Commitar `MTG/qa-fase1.ts`.
- Criar branch ou PR: o fluxo é direto na master.

## Relatório final
Ao parar na inspeção humana, informe:
- as fases feitas, com os commits;
- os resíduos que foram para o `H.2`;
- as decisões novas;
- o roteiro da virada do `H.4`.
