# Roteiro: UX de nível empresarial, depois o redesign

Objetivo em duas etapas, nesta ordem:

1. **UX:** deixar a experiência no celular sem defeito, medida contra padrões reconhecidos, sem mexer na estética.
2. **Redesign:** trocar o sistema visual (DESIGN.md) e redesenhar as telas em cima da estrutura já corrigida.

A ordem importa: redesenhar antes de consertar a estrutura significa pintar duas vezes. Na etapa 1 a Levitação continua como está; o que muda é fluxo, navegação, estados, texto e acessibilidade.

## Regras que valem para o roteiro inteiro

- **Aprovação antes de código.** Toda proposta de estrutura (wireframe) e de visual (mundo novo, telas) vai como página visual para aval antes de entrar no código.
- **Fluxo na master.** Commit e push direto; mudança grande ou em várias fases sobe atrás de chave desligada até a virada.
- **Celular de verdade.** Nada é dado como pronto só pelo navegador do desktop: toque, teclado, áreas seguras, giro e PWA instalado se conferem no aparelho.
- **Os artefatos ficam no MTG-ui**, em `docs/ux/` (contexto, avaliações, briefs, fluxos, wireframes) e `.claude/plan/ux-e-redesign/` (este roteiro e as fases).
- **As skills de estratégia escrevem arquivos; as de código mexem no código.** Intent pensa e documenta, Impeccable e Emil implementam e revisam.

## Padrões de qualidade (a régua)

Cada fase é cobrada contra esta lista. São os padrões que uma empresa usaria em auditoria:

| Área | Padrão | Meta |
|---|---|---|
| Usabilidade | 10 heurísticas de Nielsen + percurso cognitivo | nenhum achado crítico ou maior aberto |
| Acessibilidade | WCAG 2.2 nível AA | contraste 4.5:1 em texto e 3:1 em componente; foco visível; alvo de toque ≥ 24px (meta interna 44px) |
| Toque | Apple HIG / Material | alvo de 44–48px, resposta visual em < 100ms, nenhum gesto sem alternativa |
| Desempenho | Core Web Vitals no celular médio | LCP < 2.5s, INP < 200ms, CLS < 0.1 |
| Estados | inventário completo por tela | vazio, carregando, erro, offline, primeiro uso e sem permissão desenhados |
| Texto | guia de voz em PT-BR | toda mensagem de erro diz o que houve e o que fazer |
| Ética | sem padrões enganosos | nenhum dark pattern (o `/intent` tem a lista) |
| Tarefa | teste com usuário | as tarefas-chave concluídas sem ajuda por pelo menos 4 de 5 pessoas |

## Mapa das telas (escopo)

| Grupo | Rotas | Peso |
|---|---|---|
| Entrada | `/` (login), `/register`, `/criar-pin`, `/recuperar-pin`, `/convite/:token` | alto: é o "entrar sozinho" do PRODUCT.md |
| Mesa | `/play` (nova partida), `/match` | crítico: é o produto |
| Pós-partida | `/dashboard`, `/matchs`, `/matchs/:id`, `/ranking`, `/estatisticas/...` | alto |
| Grupo | `/playgroup`, `/rules`, `/profile` | médio |
| Cartas | `/cards`, `/colecao/...`, `/decks/...`, `/proxies` | médio (público secundário) |

---

# Etapa 1: UX

## Fase 0: Fundação e linha de base

**Para quê:** todo mundo (eu, as skills e você) partir do mesmo entendimento e saber de onde estamos saindo.

| Passo | Skill | Sai |
|---|---|---|
| Contexto de UX do projeto, a partir do PRODUCT.md | `/intent` (modo context) | `docs/ux/context-mtg-track.md` |
| Definir as métricas de sucesso e os contra-indicadores | `/measure` | `docs/ux/metricas.md`: tempo para começar uma partida, toques por ajuste de vida, partidas encerradas / iniciadas, partidas perdidas por recarga, % de mesas novas que chegam à 1ª partida |
| Medir a linha de base técnica | `/impeccable audit` + Lighthouse no celular | notas atuais de acessibilidade, desempenho e responsividade |

**Decisão sua nesta fase:** se o app vai ganhar medição de uso (analytics). Sem isso, as métricas viram só teste com usuário.

**Pronto quando:** existe o arquivo de contexto, as métricas estão escritas e a linha de base está anotada.

## Fase 1: Diagnóstico

**Para quê:** uma lista única de problemas, com gravidade, antes de qualquer solução.

| Passo | Skill | Foco |
|---|---|---|
| Avaliação heurística e percurso cognitivo por grupo de telas | `/evaluate` | começar pela Mesa e pela Entrada |
| Crítica de design com nota | `/impeccable critique` | hierarquia, clareza, consistência |
| Acessibilidade como disciplina | `/include` | leitor de tela na mesa, contraste dos textos mais apagados, foco, movimento reduzido |
| Dados extremos | `/break-ui` | nomes longos de jogador e comandante, 6 assentos, listas vazias e enormes |
| Conteúdo que pula | `/fix-layout-shift` | carregamento lento em 375px |
| Comportamento nativo | `/mobile-native` (revisão) | o que sobrou do passe de 2026-12-06 |

**Sai:** `docs/ux/backlog.md`, com cada achado classificado (crítico, maior, menor, cosmético), a heurística ou critério WCAG violado e a skill que corrige.

**Pronto quando:** o backlog está priorizado e você aprovou a ordem.

## Fase 2: Pesquisa e estratégia

**Para quê:** confirmar com gente de verdade o que o diagnóstico supõe, e enquadrar os problemas grandes.

| Passo | Skill | Sai |
|---|---|---|
| Plano de teste de usabilidade com a Magicria (5 pessoas, celular na mesa) | `/investigate` | roteiro com tarefas: montar mesa de 4, registrar dano de comandante, trocar assentos, encerrar, achar o ranking, entrar sem convite |
| Rodar o teste (você conduz) e sintetizar | `/investigate` (síntese) | `docs/ux/pesquisa-r1.md` |
| Brief dos problemas grandes | `/strategize` | brief da entrada sem convite (a questão em aberto do PRODUCT.md) e do que a pesquisa revelar |
| Quando travar | `/philosopher` | outras formas de olhar o problema |

**Pronto quando:** a pesquisa confirmou ou derrubou os achados críticos e os briefs estão aprovados.

## Fase 3: Estrutura (o desenho da UX)

**Para quê:** decidir como a experiência funciona, ainda em cinza.

| Passo | Skill | Decide |
|---|---|---|
| Arquitetura de informação e navegação no celular | `/organize` | barra inferior ou menu em folha, nomes das seções, onde mora cada coisa |
| Fluxos de ponta a ponta | `/journey` | primeira entrada (cadastro → PIN → playgroup → 1ª partida), montar e jogar, pós-partida, coleção |
| Estados fora do caminho feliz | `/fortify` | inventário por tela: vazio, carregando, erro, offline (crítico na mesa), primeiro uso |
| Texto de interface | `/articulate` | guia de voz PT-BR e revisão de botões, erros, confirmações e estados vazios |
| Celular e desktop | `/transpose` | o que muda de prioridade entre a mesa no celular e a consulta no desktop |
| Serviços por trás (só se precisar) | `/blueprint` | convite, e-mail de PIN, salvamento da mesa |
| Telas em cinza, clicáveis | `/wireframe` | estrutura de cada tela alterada |

**Portão de aprovação:** os wireframes clicáveis vão como página visual. Só seguem para código depois do seu aval.

**Fora de propósito:** `/localize` (o app é só PT-BR) e `/present` / `/storytelling` (só se você for apresentar para alguém).

## Fase 4: Implementar a UX (sem mudar o visual)

**Para quê:** levar a estrutura aprovada para o código, na estética atual.

| Passo | Skill |
|---|---|
| Fluxos e navegação novos | `/impeccable` (pedido de mudança na tela) + `/impeccable onboard` para o primeiro uso |
| Estados e casos de borda | `/impeccable harden` |
| Textos | `/impeccable clarify`, seguindo o guia do `/articulate` |
| Telas em vários tamanhos | `/impeccable adapt` |
| Gestos (folhas, deslizes) | `/gestures` |
| Velocidade | `/impeccable optimize` + `/animation-performance` |

**Validação da fase:**
- `/evaluate` de novo nas mesmas telas (o backlog crítico e maior tem que zerar);
- ~~segunda rodada de teste com usuário (`/investigate`)~~: pulada por decisão de Guilherme (2026-12-09);
- comparação com a linha de base (`/measure`);
- `/qa-guiado` antes de cada virada.

**Pronto quando:** a régua de qualidade inteira passa, menos a linha de tarefas com usuário, que fica sem medida nesta fase.

---

# Etapa 2: Redesign

## Fase 5: Novo sistema visual

**Para quê:** trocar a identidade inteira, com a estrutura da Etapa 1 preservada.

| Passo | Skill | Sai |
|---|---|---|
| Pedido de redesign: o Impeccable trata a Levitação como referência a superar, não como algo a polir | `/impeccable` (redesign) | oficina de mundo visual com direções diferentes |
| Alternativas reais lado a lado | `/prototype` | 2 ou 3 direções aplicadas à mesma tela-chave (a mesa) |
| Referências de material e movimento físico | `/apple-design` | se a direção for por aí |
| Bibliotecas, se a direção pedir peças novas | `/pick-ui-library` | escolha justificada |

**Portão de aprovação:** as direções vão como página visual; você escolhe uma (ou combina). Daí sai o **DESIGN.md novo**, substituindo o atual.

Depois do aval:
- `/impeccable extract`: os tokens novos entram no `styles.css` e nos componentes helm;
- `/learn-taste`: as correções que você fizer nas rodadas viram regra no DESIGN.md, para não se repetirem.

## Fase 6: Redesenhar as telas

**Ordem:** moldura (header, navegação, folhas, botões) → Entrada → Mesa e Nova partida → Pós-partida → Grupo → Cartas. Primeiro a moldura, porque ela aparece em todas as telas.

Ciclo por tela:
1. `/impeccable shape <tela>`: brief e proposta visual, para aval;
2. implementação;
3. `/impeccable typeset`, `layout` e `colorize`, quando a tela pedir;
4. movimento: `/animate` e `/choreograph`, depois `/review-animations`, e `/remove-animations` onde sobrar;
5. `/impeccable polish`, depois `/impeccable critique`.

As telas que já viraram sobem atrás de chave até a moldura e a mesa estarem prontas, para o app não ficar com dois visuais misturados.

## Fase 7: Garantia de qualidade e fechamento

| Passo | Skill |
|---|---|
| Auditoria final | `/impeccable audit` + `/include` + `/break-ui` + `/fix-layout-shift` |
| QA funcional antes da virada | `/qa-guiado` |
| Teste em aparelhos | um iPhone e um Android médio, PWA instalado, em retrato e paisagem |
| Registrar o sistema final | `/impeccable document` (DESIGN.md e design.json regenerados) |
| Medir depois de publicar | `/measure` contra a linha de base da Fase 0 |
| Pacote para quem construir depois (opcional) | `/specify` |

---

## Resumo das skills por fase

| Fase | Intent | Impeccable | Emil |
|---|---|---|---|
| 0 Fundação | intent, measure | audit | — |
| 1 Diagnóstico | evaluate, include | critique | break-ui, fix-layout-shift, mobile-native |
| 2 Pesquisa | investigate, strategize, philosopher | — | — |
| 3 Estrutura | organize, journey, fortify, articulate, transpose, wireframe, blueprint | — | — |
| 4 UX no código | evaluate, investigate, measure | harden, onboard, clarify, adapt, optimize | gestures, animation-performance |
| 5 Sistema visual | — | redesign, extract | prototype, apple-design, pick-ui-library, learn-taste |
| 6 Telas | — | shape, typeset, layout, colorize, polish, critique | animate, choreograph, review-animations, remove-animations |
| 7 Qualidade | include, measure, specify | audit, document | break-ui, fix-layout-shift |

## Como começar

Fase 0, passo 1: `/intent` em modo context, a partir do PRODUCT.md. Leva uma sessão, e a Fase 1 começa logo depois pela Mesa.

---

## Andamento

### Fase 0 (2026-12-07)

- **Feito:**
  - contexto em `docs/ux/context-mtg-track.md`;
  - métricas em `docs/ux/metrics-mtg-track.md`;
  - linha de base técnica em `docs/ux/baseline-2026-12.md`;
  - decisões em `docs/decisions.md`;
  - medição implementada: tabela `ux_events` e `POST /events` na API (MTG), `AnalyticsService` no front com 17 eventos.
- **Decidido:** medição de uso por eventos anônimos, gravados pela própria API.
- **Falta para fechar a fase:**
  - rodar `MTG/db/2026-12-07-eventos-ux.sql` em produção e publicar os dois repositórios;
  - ler a linha de base depois de duas semanas.

  A Fase 1 pode começar em paralelo, porque não depende desses números.
### Fase 1 (2026-12-07)

- **Feito:** os seis passes, consolidados em `docs/ux/backlog.md`: 42 itens em 6 ondas, sendo 3 críticos e 22 maiores. Crítica do Impeccable: 22/40.
- **Fechada:** ordem das ondas aprovada por Guilherme em 2026-12-07. Direção para a Fase 3: encerrar e dano de comandante escolhidos no próprio assento; a rosca fica só com o que é de todos.
- **Itens da Fase 0 que já entraram no backlog da Fase 1:**
  - contraste de `--text-faint` (2,83:1) e `--foreground-subtle` (3,65:1);
  - LCP acima de 2,5 s nas telas de entrada.

### Fase 2 (2026-12-07)

- **Feito:** plano do teste de usabilidade em `docs/ux/plano-teste-r1.md`. Uma partida real observada (tarefas A1 a A8) e sessões individuais (B1 e B2), com 4 jogadores da Magicria e 1 ou 2 de fora.
- **Falta:**
  - você conduz o piloto e as sessões;
  - a síntese em `docs/ux/pesquisa-r1.md`;
  - o brief da entrada sem convite (`/strategize`), depois da pesquisa.
- **Atualização (2026-12-07):** o teste já tinha sido feito pelo grupo; a síntese está em `docs/ux/pesquisa-r1.md`, e o backlog foi ajustado aos achados.
  - **Confirmados:** os críticos da mesa (sair sem vencedor, vencedor marcado, contadores), o dano de comandante e a leitura de longe.
  - **Rebaixados:** montar a mesa e a entrada sem convite.
  - **Falta:** o brief da mesa centrada no assento (`/strategize`), que substitui o brief da entrada sem convite.
- **Fase 2 fechada (2026-12-07):**
  - brief em `docs/ux/brief-mesa-assento.md`;
  - partida fechada sem vencedor fica no histórico, fora do ranking;
  - qualquer pessoa à mesa encerra.
- **Fase 3 fechada:** fluxo da mesa (docs/ux/journey-mesa-assento.md e .html), estados (docs/ux/states-mesa-assento.md), textos (docs/ux/copy-mesa-assento.md) e rascunhos clicáveis (docs/ux/wireframes-mesa-assento.html) prontos. **Rascunhos aprovados por Guilherme em 2026-12-07.** **Próxima:** plano de implementação da mesa (Fase 4) atrás de chave, em `.claude/plan/mesa-assento/`.

### Fase 4 — mesa centrada no assento (2026-12-07)

- **Em produção desde 2026-12-07 e aprovada por Guilherme.**
  - **Virada:** SQL de `closed_at` no Neon, API até `8b67fce` no Render e chave `mesaAssento` ligada em `49731a2`.
  - **Sem volta à mesa antiga:** a chave `mesaAssento` e a mesa antiga saíram do código em 2026-12-08.
- **O que entrou:**
  - fechar sem vencedor;
  - encerrar no assento sem nada marcado;
  - toque, segurar ±5 e variação desfazível;
  - contadores e dano de comandante por deslize no próprio assento;
  - fora e "Voltar ao jogo";
  - menu da mesa só com o que é de todos;
  - mesa que não se perde sem rede.
- **Inspeção:**
  - feita pelo PR GuihMachado/MTG-Track#9 (`4fb2473`);
  - teste no celular real (toque × deslize) aprovado por Guilherme;
  - plano encerrado em `9390d58`.
- **Resíduos guardados** para depois: `docs/ux/backlog.md`, itens 44 a 50.
- **Backlog:** a mesa atacou a Onda 1 inteira (#1–5, #20) e partes das Ondas 2, 3 e 6 (#8, #12, #14, #32, #35, #43, #42). A confirmação item a item fica para o `/evaluate` da validação da fase.
- **Depois:** a Onda 4 (montar a mesa), na seção seguinte.

### Fase 3 — Onda 4, montar a mesa e voltar a ela (2026-12-07)

- **Desenho pronto:** fluxo (`docs/ux/journey-montar-mesa.md` e `.html`), estados (`states-montar-mesa.md`), textos (`copy-montar-mesa.md`) e rascunhos clicáveis (`wireframes-montar-mesa.html`).
- **Decisões de Guilherme:**
  - mesa aberta só gera aviso no painel, sem impedir partida nova;
  - a Nova partida repete a última mesa num toque e traz o dono no assento 1, com o nome;
  - sem faixa de mesa aberta na Nova partida.
- **Risco crítico achado:** começar partida nova sobrescreve a mesa aberta do celular sem salvá-la. O desenho salva a mesa aberta antes de criar a nova.
- **Rascunhos aprovados por Guilherme em 2026-12-07.** Implementado atrás da chave `montarMesa` e **em produção desde 2026-12-07** (chave ligada em 85b63ff). O plano foi removido e fica recuperável por `git log --diff-filter=D -- .claude/plan/montar-mesa`; os resíduos estão em `docs/ux/backlog.md` (#51–61).
- **Implementação (2026-12-07):** fases 1 a 7 do plano feitas, verificadas e pushadas atrás da chave `montarMesa` (ligada em desenvolvimento, desligada em produção): salvar a mesa aberta antes da nova, `?limit` no histórico (API), cartão "Mesa aberta" no painel, "Mesma mesa da última vez", vida à vista e avisos no assento, playgroup só com você, sem rede e erros. Docs de UX atualizados ao construído; resíduos R1–R11 em `plan.json`.
- **Revisão, inspeção e virada feitas;** plano removido em `276441d`.

### Fase 4 — o que sobrou do backlog (2026-12-07)

- Situação conferida no código em `docs/ux/backlog.md`, seção "Situação em 2026-12-07": 13 resolvidos, 12 parciais, 13 abertos (Onda 5 fora, fica para o redesign).
- **Pacote Mesa: leitura e acessibilidade (2026-12-08):** escolhido primeiro. Desenho em `docs/ux/mesa-leitura.md` e rascunhos em `docs/ux/wireframes-mesa-leitura.html`. Guilherme decidiu: a mesa não mostra de quem é a vez (#10); os gestos ficam só no menu (#31); a rosca não vira para quem tocou (#6); sem anúncios para leitor de tela (#11, #12). **Aprovado em 2026-12-08**; plano em `.claude/plan/mesa-leitura/`. **Construído em 2026-12-08** atrás de `mesaLeitura` (fases 1–5 pushadas: chave, rosca, painel Gestos, texto legível, foco e toque; docs e backlog atualizados). **Em produção desde 2026-12-08** (inspeção de Guilherme feita, virada 569b2d9, conferida no celular); plano removido.
- **Pacote Entrada e app inteiro (2026-12-08):** desenho em `docs/ux/entrada-app.md` e rascunhos em `docs/ux/wireframes-entrada-app.html`. Guilherme decidiu: as confirmações de apagar e sair ficam no aviso de 10 s; sem cuidado específico com leitor de tela no app inteiro; sem puxar-para-atualizar. **Aprovado em 2026-12-08**; plano em `.claude/plan/entrada-app/`. **Construído em 2026-12-08** atrás de `entradaApp`, com as fases 1 a 6 pushadas: chave, cabeçalho, carga, erro na tela, textos, toque e nativo. O cabeçalho e a carga ficaram fora da chave e já estão em produção. Na Vercel, o LCP foi de 3,8 s para 0,8 s (PSI) e o CLS de 0,068 para 0. Docs, backlog e linha de base foram atualizados. A revisão ficou sem achado aberto. Guilherme respondeu o H.2 e o H.3 em 2026-12-09, e as correções (R1, R3, R4, R5, H.3.1) foram feitas antes da virada. **Em produção desde 2026-12-09** (virada f73b0cc, conferida no celular); plano removido. A chave `entradaApp` e o caminho antigo saíram do código no mesmo dia.
- **Pacote Painel, Partidas e Coleção (2026-12-09):** desenho em `docs/ux/painel-partidas-colecao.md` e rascunhos em `docs/ux/wireframes-painel-partidas-colecao.html`. Guilherme decidiu: Partidas cresce por "Mostrar mais", 20 de cada vez, com os filtros na API; o Painel sem partida encerrada mostra "—" e uma frase. **Aprovado em 2026-12-09**; plano em `.claude/plan/painel-partidas/`.
  - **Construído em 2026-12-09** atrás de `painelPartidas`, com as fases 1 a 8 pushadas:
    - a chave;
    - a API com `offset`, `result` e `commander`;
    - a carga do Painel;
    - Partidas com "Mostrar mais";
    - a grade da Coleção por lotes;
    - o Painel vazio;
    - o plural e as iniciais;
    - o seletor de deck, a linha de partida e o Encerrar.
  - Ficaram fora da chave e já estão em produção: a API, a carga do Painel, a grade, o plural, as iniciais e o diálogo de encerrar, que cabe na tela.
  - Docs e backlog foram atualizados.
  - No H.3, Guilherme pediu que o placar do Deck da vez conte pelo deck (`deck_id`). Isso entrou antes da virada, com a API em MTG 7c0f9b3.
  - **Em produção desde 2026-12-09**, com a virada no PR #13 (afe150c), conferida no celular. A chave e o caminho antigo saíram do código no mesmo dia, e o plano foi removido. **A Fase 4 está fechada.**
- **Próxima:** validação da Fase 4 (`/evaluate` e `/measure`; a segunda rodada com usuários foi pulada).

### Validação da Fase 4 (2026-12-09)
- **`/evaluate`** ([avaliacao-fase4.md](../../../docs/ux/avaliacao-fase4.md)):
  - Nenhum padrão manipulativo e nenhum crítico aberto.
  - Os dois maiores que sobram são do sistema visual: #21 (ouro com quatro papéis) e #23 (contraste de 2,84:1). Os dois entram na Fase 5 por desenho do roteiro.
  - Sobram três menores novos ou rebaixados: #27 (resto), #62 e #63.
- **`/measure`** ([medicao-fase4.md](../../../docs/ux/medicao-fase4.md)):
  - As telas públicas na Vercel deram LCP de 0,8 s e CLS de 0, com nota 100 de desempenho, contra 3,2 a 3,8 s antes.
  - A leitura de campo das cadeias 1, 2, 3 e 5 fica para 2026-12-23. Guilherme roda as consultas.
- **Correções:** Guilherme pediu para corrigir os menores. Os #27, #62 e #63 foram corrigidos no mesmo dia. Sobram só os maiores do sistema visual (#21 e #23), que são da Fase 5.
- **Decisão pendente de Guilherme:** começar a Etapa 2 antes da leitura de campo de 2026-12-23, ou esperar por ela.
