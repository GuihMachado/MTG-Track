# Backlog de UX

Cada linha aponta o achado completo:
- [aval]: [avaliação da Mesa e da Entrada](avaliacao-mesa-entrada.md);
- [a11y]: [acessibilidade](a11y-fase1.md);
- [dados]: [dados extremos e comportamento nativo](dados-e-nativo-fase1.md);
- [crítica]: [crítica do Impeccable](../../.impeccable/critique/2026-12-07T05-13-28Z__src-app-pages-match.md), 22/40;
- [base]: [linha de base](baseline-2026-12.md);
- [teste]: [pesquisa de usabilidade, rodada 1](pesquisa-r1.md).

Gravidade:
- **crítico:** impede a tarefa ou grava dado errado;
- **maior:** atrito forte ou dano;
- **menor:** atrito recuperável;
- **cosmético:** acabamento.

## Ordem proposta

### Onda 1: a mesa não pode mentir nem prender

| # | Problema | Gravidade | Viola | Quem corrige | Fonte |
|---|---|---|---|---|---|
| 1 | A mesa só se fecha declarando um vencedor; não dá para descartar a partida nem sair dela e voltar. No teste, a mesa travou ao precisar sair sem vencedor | crítico | controle e liberdade; prevenção de erros | `/journey` | [aval], [teste] |
| 2 | O encerramento já vem com o vencedor marcado e oferece o eliminado como vencedor. No teste, confirmaram o marcado sem conferir | crítico | prevenção de erros | `/journey` | [aval], [crítica] F13, [teste] |
| 3 | Veneno, energia e outros contadores só nascem por deslize. No teste, o grupo achou por acaso, e quem não consegue deslizar não os registra | crítico | descoberta; WCAG 2.5.1 Gestos de ponteiro | `/journey` + `/include` | [a11y] 1, [teste] |
| 4 | O modo de contador parece o de vida (mesmo numeral, rótulo de 10px) e não volta sozinho para vida. No teste, marcaram outro contador achando que era veneno | crítico | visibilidade do estado; prevenção de erros | `/journey` | [crítica] F3, [teste] |
| 20 | O dano de comandante não é encontrado na rosca, a origem aparece pelo comandante sem o jogador, são 4 passos e os nomes saem cortados e de lado. No teste, travou nas quatro frentes | maior | descoberta; eficiência; consistência | `/journey` | [aval], [dados] 3, [teste] |
| 5 | A variação de vida some rápido demais para a mesa conferir; os sinais − e + somem a 32% de opacidade; cada toque vale 1 ponto. No teste, a mesa pediu a variação por mais tempo e segurar para ±5 | maior | visibilidade do estado; eficiência | `/impeccable layout` + `/journey` | [crítica] F2, F14, [teste] |

### Onda 2: a mesa precisa ser lida de qualquer lado

| # | Problema | Gravidade | Viola | Quem corrige | Fonte |
|---|---|---|---|---|---|
| 6 | A rosca e o diálogo de encerrar abrem sempre em retrato, de lado ou de ponta-cabeça para quem está à mesa | maior | correspondência com o mundo real | `/impeccable shape` | [crítica] F1 |
| 7 | Nos submenus da rosca, as fatias seguem a ordem da lista, não o lugar de cada jogador na mesa | maior | correspondência com o mundo real; memória | `/impeccable shape` | [crítica] F4 |
| 8 | Texto de 7 a 10px na mesa: nome do assento, "FORA", "TURNO", rótulo do modo. No teste, com 5 jogadores, vidas, contadores, nomes e quem está fora eram difíceis de ler do próprio lugar | maior | WCAG 1.4.4; legibilidade a distância | `/impeccable typeset` | [crítica] F6, F8, F9; [a11y] 11; [teste] |
| 43 | O assento se identifica pelo nome do jogador, em 10px, e não pelo comandante que a mesa reconhece; o grupo sugeriu identificar o assento pelo comandante | maior | reconhecer em vez de lembrar | `/impeccable shape` | [teste] |
| 9 | Nomes longos cortados sem reticências no assento, despejados inteiros no centro da rosca e cortados por contagem fixa nas fatias (a legenda do dano perde a vítima) | maior | prevenção de erros | `/fortify` | [dados] 1, 2, 3 |
| 10 | A mesa não diz de quem é a vez, só o número do turno | menor | visibilidade do estado | `/journey` | [crítica] F6 |

### Onda 3: a mesa para quem não enxerga ou não toca

| # | Problema | Gravidade | Viola | Quem corrige | Fonte |
|---|---|---|---|---|---|
| 11 | O resultado do dado não chega ao leitor de tela | crítico | WCAG 4.1.3 Mensagens de status | `/include` | [a11y] 2 |
| 12 | Vida, eliminação e turno mudam em silêncio para o leitor de tela | maior | WCAG 4.1.3 | `/include` | [a11y] 3 |
| 13 | A rosca e as folhas não levam nem devolvem o foco, e o que fica atrás continua alcançável | maior | WCAG 2.4.3 Ordem do foco | `/include` | [a11y] 4, 5; [aval] |
| 14 | O dano de comandante de cada oponente se distingue só pela cor | maior | WCAG 1.4.1 Uso de cor | `/include` | [a11y] 6 |
| 15 | Os seletores da nova partida não dizem a qual assento pertencem | maior | WCAG 2.4.6 Cabeçalhos e rótulos | `/include` | [a11y] 7 |

### Onda 4: montar e sair da mesa

| # | Problema | Gravidade | Viola | Quem corrige | Fonte |
|---|---|---|---|---|---|
| 16 | Montar a mesa custa uma dúzia de toques: 2 assentos, sem o dono, sem a última mesa, com ciclos cegos de vida inicial e primeiro turno. No teste, a mesa de 5 foi montada sem problema | menor | eficiência; reconhecer em vez de lembrar | `/journey` | [aval]; [crítica] F12; [teste] |
| 17 | Com mesa aberta, a ação principal do painel leva a outra partida, e a volta é um "Voltar" âmbar ambíguo | maior | visibilidade do estado | `/journey` | [crítica] F17 |
| 18 | Playgroup sem outros jogadores vira beco sem saída na nova partida, com aviso de "cadastrar" | maior | ajudar a recuperar de erros | `/fortify` | [dados] 7 |
| 19 | O assento incompleto não é apontado; o aviso é um toast genérico | menor | ajudar a recuperar de erros | `/fortify` | [aval] |

### Onda 5: sistema visual (entra na Fase 5)

| # | Problema | Gravidade | Viola | Quem corrige | Fonte |
|---|---|---|---|---|---|
| 21 | O ouro faz quatro papéis (moeda, seleção, mesa aberta, 4Fun desligado), e o âmbar de vida baixa fica vizinho do anel de ouro do vencedor | maior | The One Gold Rule | `/impeccable colorize` | [crítica] F5; [a11y] 12 |
| 22 | Fatias da rosca preenchidas com cor de mana nos submenus | menor | The Mana Is Light Rule | `/impeccable colorize` | [crítica] F7 |
| 23 | Contraste: `--text-faint` 2,8:1, `--foreground-subtle` 3,6:1, eliminado 1,8:1, divisória do login 2,2:1, assinatura 1,7:1 | maior | WCAG 1.4.3 Contraste | `/include` + `/impeccable colorize` | [base]; [crítica] B |
| 24 | Moeda e rosca flutuam e o halo pulsa sem parar no centro da mesa | menor | The One Floater Rule | `/impeccable quieter` | [crítica] F10 |
| 25 | Rótulos de 10px (label-caps) abaixo do piso em todas as telas; 383 valores soltos fora dos tokens | menor | consistência | `/impeccable typeset` + `/impeccable extract` | [crítica] B; [base] |

### Onda 6: toque, carga e textos

| # | Problema | Gravidade | Viola | Quem corrige | Fonte |
|---|---|---|---|---|---|
| 26 | O header pisca e a tela pula 56px em toda carga fria (CLS de 0,07 a 0,14; 0,14 no login) porque `showHeader` nasce ligado e só é corrigido na primeira navegação (`app.ts:69`) | maior | estabilidade visual (CLS) | `/fix-layout-shift` | [crítica] F18; medição desta fase |
| 27 | As fatias da rosca, os botões `hlmBtn` e vários controles próprios não reagem ao toque; dois hovers escaparam do portão | maior | sensação nativa | `/mobile-native` | [dados] nativo 1–4 |
| 28 | Erros de validação mudos para o leitor de tela; erro da API só no toast; confirmações destrutivas em toast que some em 10s | maior | WCAG 3.3.1; 2.2.1 | `/include` + `/articulate` | [a11y] 8, 9 |
| 29 | Histórico de partidas e grade da coleção chegam e são desenhados inteiros; o painel baixa tudo para mostrar 5 | maior | desempenho | `/impeccable optimize` | [dados] 6, 11 |
| 30 | LCP de 3,2 a 3,8 s nas telas de entrada; 120 KiB de JS sem uso | maior | Web Vitals | `/impeccable optimize` | [base] |
| 31 | Os gestos-chave (deslize, toque duplo, segurar) não são ensinados em lugar nenhum. No teste, os contadores foram achados por acaso | maior | ajuda e documentação | `/impeccable onboard` | [crítica] H10; [teste] |
| 32 | "Encerrar" encostado em "Vidas" e "Turno" numa roda de 8 fatias | menor | prevenção de erros | `/impeccable distill` | [crítica] F11 |
| 33 | Seletor de deck: os símbolos de mana espremem o nome ("Atraxa Su…"); na linha de partida, o selo "de {dono}" apaga comandante e duração | menor | legibilidade | `/fortify` | [dados] 4, 5 |
| 34 | Mesa de 6 em celular baixo: contadores em várias linhas e vida de 4 dígitos estouram a placa | menor | layout | `/fortify` | [dados] 8 |
| 35 | "Vidas" na rosca reinicia a partida; "Salvar · não salva" soa como falha | menor | correspondência com o mundo real | `/articulate` | [aval] |
| 36 | Painel de quem não jogou mostra 0% e 0 vitórias, com rótulo em inglês; "U/G/W" e "0V · 0D" são códigos | menor | correspondência com o mundo real | `/articulate` | [aval]; [crítica] F19 |
| 37 | "uso pessoal" contradiz o alcance público; placeholder "Machadao" parece valor preenchido | menor | marca | `/articulate` | [crítica] F16 |
| 38 | Folhas da nova partida e do PIN deixam a página de trás rolar; segurar o dedo seleciona texto de partida | menor | sensação nativa | `/mobile-native` | [dados] nativo 5, 6 |
| 39 | PIN "oculto" lido em voz alta; anel de foco some no toque; chips de contador abaixo de 24px; toque duplo da moeda sem alternativa para leitor de tela | menor | WCAG 2.5.8, 2.4.7 | `/include` | [a11y] 10, 13–15 |
| 40 | Emoji no início do nome vira "�" nas iniciais; plural fixo ("1 jogos") | menor | i18n | `/fortify` | [dados] 9, 10 |
| 41 | Sem puxar-para-atualizar no app instalado; formulários sem dica de Enter; corretor na confirmação de apagar playgroup | cosmético | sensação nativa | `/mobile-native` | [dados] nativo 7–9 |
| 42 | No encerramento, "Encerrar Partida" tem o mesmo peso de "Cancelar" e caixa diferente do título; "email" e "E-mail" no cadastro | cosmético | consistência | `/impeccable polish` | [aval]; [crítica] F15 |

### Resíduos da mesa centrada no assento (guardados em 2026-12-07)

A mesa nova está em produção e aprovada. Estes pontos ficaram da inspeção. Guilherme vai resolvê-los depois, e nenhum bloqueia o uso.

| # | Problema | Gravidade | Origem |
|---|---|---|---|
| 44 | No encerrar, o painel "Quem venceu?" cobre parte do nome do comandante e do jogador nos assentos vizinhos ao centro (os "Venceu?" ficam livres) | menor | C7.1 / C7.3 |
| 45 | `seat-nova.css` passou do aviso de orçamento de 4 kB (5,03 kB; o erro só dispara em 8 kB) | cosmético | C7.1 / C7.3 |
| 46 | A tela "Sem conexão" não tem o ícone (i) do rascunho ao lado do título, e os botões ficam dentro do cartão em vez de abaixo dele | cosmético | C8.2 |
| 47 | Quando a rede volta sem recarregar a página, a mesa é enviada direto, sem comparar com uma salva mais nova feita por outro celular durante a queda. A comparação só acontece ao reabrir | menor | C8.3 |
| 48 | O estado "Último assento de pé" (o centro pulsa com "Encerrar?") não foi construído | menor | CD.1 |
| 49 | Com todos os assentos fora, nenhum mostra "Venceu?", então a mesa só fecha sem vencedor ou depois de alguém voltar ao jogo. O states previa poder tocar num assento fora. **Decisão de produto pendente** | menor | CD.1 |
| 50 | O leitor de tela diz, no centro da mesa, "Turno N. Toque para os comandos da mesa, toque duplo para passar o turno", em vez do "Menu da mesa. Toque duplo passa o turno" do copy deck | cosmético | CD.1 |

### Resíduos do montar-mesa (guardados em 2026-12-07)

A montagem nova (Onda 4) está em produção e os prints foram aprovados. Estes pontos ficaram da inspeção e da revisão. Guilherme vai decidi-los depois, e nenhum bloqueia o uso.

| # | Problema | Gravidade | Origem |
|---|---|---|---|
| 51 | Um deck emprestado de alguém que saiu do playgroup volta, ao reutilizar a mesa, com a linha "O deck X não existe mais. Escolha outro.". O deck existe, só não está mais disponível. Manter o texto ou criar um motivo próprio (ex.: "O deck X era de <dono>, que saiu do <grupo>")? **Decisão de produto pendente** | menor | revisão, H.3.1 |
| 52 | O tempo da mesma mesa aparece em dois formatos no painel: no cartão "há 1 h 20 min", na linha da lista "Em andamento · 81 min". Unificar a lista no formato do cartão (mexe também em Partidas)? | cosmético | C4.1 (R2) |
| 53 | O rascunho contorna só o seletor que falta; o app contorna a placa do assento inteira | menor | C5.4 (R3) |
| 54 | A ação do aviso "Mesa trocada pela da última vez." é lida só como "Desfazer"; o copy deck pede "Desfazer e voltar à montagem anterior" para o leitor de tela. O aviso compartilhado não aceita rótulo próprio na ação | menor | C5.2 (R4) |
| 55 | Um assento completo com deck vermelho tem um halo que lembra um pouco a marca de falta | menor | C6.2 (R5) |
| 56 | Num print do jogador repetido as miniaturas dos decks saíram vazias logo depois de um recarregamento do CSS. Conferir que a arte sempre carrega | menor | C6.3 (R6) |
| 57 | A linha de erro de Começar, fixa acima da pílula, cobre o conteúdo embaixo dela na rolagem (como a etiqueta Primeiro turno) | menor | C7.3 (R7) |
| 58 | "Só você no <grupo> por enquanto" usa "no" fixo e fica "no Mesa da Eva" com nome feminino. Trocar por "em <grupo>"? | cosmético | C7.1 (R8) |
| 59 | Se a sessão expira ao tocar em Começar, o login não volta para a Nova partida depois de entrar | menor | fase 7 (R9) |
| 60 | O Primeiro turno ainda é o mini-cartão que alterna Sortear/Eu escolho a cada toque; o copy deck pede o grupo de opções "Sortear · Eu escolho" | menor | fase 8 (R11) |
| 61 | Nota de QA, sem efeito no produto: a API local de QA roda sem `PLAYGROUPS_ENFORCED`, e os testes de playgroup precisaram de uma segunda API local (porta 3002) com a chave ligada | cosmético | C7.1 (R10) |

## Situação em 2026-12-07, depois da mesa nova e da montagem nova
Conferido no código com as duas chaves ligadas, como em produção.
- **Resolvidos:** #1–5, #14, #15, #17, #18, #19, #20, #32 e #43 (a Onda 1 e a Onda 4 inteiras, menos o primeiro turno).
- **Parciais:**
  - #6: o encerrar já gira com o assento; a rosca e os painéis do centro não.
  - #7: só o submenu Cor segue a ordem da lista.
  - #8: "TURNO" em 7px, legendas da rosca em 9,5–10px, 11px na mesa de 5–6.
  - #9: "Quem começa" e fatias de Cor cortam por contagem.
  - #12: a troca de turno e o "fora" não são anunciados.
  - #16: o primeiro turno ainda é um ciclo; é o #60.
  - #30: Regras e Proxies já carregam sob demanda; o resto, não.
  - #34: o numeral não encolhe com 4 dígitos, e os selos não quebram linha.
  - #35: "não salvo" antes do primeiro salvamento.
  - #36: "Win rate" em inglês, 0% e "0V · 0D" no painel.
  - #39: o PIN aparece em texto, o anel de foco some no toque, e o remover tem 28px.
  - #42: diálogo de encerrar em Partidas; "email" e "E-mail".
- **Abertos:** #10, #11, #13, #26, #27, #28, #29, #31, #33, #37, #38, #40 e #41.
- **Para medir:** #26 (CLS) e #30 (LCP).

## Pacote Mesa: leitura e acessibilidade (2026-12-08)
Em produção desde 2026-12-08 (virada 569b2d9; a chave `mesaLeitura` e o caminho antigo saíram do código no mesmo dia; [mesa-leitura.md](mesa-leitura.md)). Os resíduos foram decididos por Guilherme no H.2; o plano foi removido (recuperável por `git log --diff-filter=D -- .claude/plan/mesa-leitura`).
- **Resolvidos com a chave:**
  - #7: a subvista Cor segue o lugar de cada assento, no sentido do relógio.
  - #13: a rosca e os painéis do centro (Gestos, Recomeçar, Quem venceu?, Fechar sem vencedor) levam o foco, prendem o Tab e devolvem o foco ao centro da mesa.
  - #31: a fatia Gestos abre o painel "Gestos da mesa"; nada aparece sozinho.
  - #35: Salvar fica sem apoio antes do primeiro salvamento (H.3.1). "Vidas" já tinha saído da rosca.
- **Parciais:**
  - #8: piso de 12px em toda a mesa ("TURNO", legendas da rosca, cabeçalho e apoio na mesa de 5–6). A dica "Tocar para trocar" do modo Lugar também sobe para 12px (H.2).
  - #9: "Quem começa" e as fatias de Cor cortam pela largura, com reticências; o nome do centro vai a 2 linhas. O nome no assento não mudou.
  - #27: fatias e centro da rosca afundam ao toque. Os botões `hlmBtn` e os hovers fora da mesa não fazem parte do pacote.
  - #34: o numeral encolhe com 3 a 5 caracteres e os selos quebram em linhas, sem "+N" (H.2). A vida negativa continua como FORA.
  - #39: o anel de foco aparece com teclado também no celular. O PIN, o remover de 28px e a alternativa ao toque duplo ficam de fora.
- **Decididos que não (Guilherme, 2026-12-08):** #6 (a rosca não vira para quem tocou), #10 (sem indicação de vez), #11 e #12 (sem anúncios para leitor de tela).

## Pacote Entrada e app inteiro (2026-12-08)
Está em produção desde 2026-12-09 (virada f73b0cc, conferida no celular). O desenho está em [entrada-app.md](entrada-app.md). O plano foi removido e pode ser recuperado com `git log --diff-filter=D -- .claude/plan/entrada-app`. O cabeçalho (#26) e a carga (#30) ficaram fora da chave e já estão em produção.
- **Resolvidos:**
  - #26: o cabeçalho nasce certo para a rota da primeira tela. O CLS caiu de 0,069 para 0,000 no Entrar e no Criar conta (build de produção local, 375x812, sem cache).
  - #30: a carga inicial ficou só com a entrada. O JavaScript inicial caiu de 1,36 MB para 736 kB. O LCP na Vercel, pelo PageSpeed Insights, ficou em 0,8 s no Entrar e no Criar conta ([baseline-2026-12.md](baseline-2026-12.md)).
  - #37: a assinatura diz "grátis · sem anúncios", e o exemplo do nome diz "Como te chamam na mesa" (com a chave).
  - #38: as seis folhas (emprestar deck, deck rápido, trocar PIN, filtros, criar playgroup, colar convite) travam a página de trás e devolvem a posição ao fechar. A linha de partida não seleciona texto (com a chave).
- **Parciais:**
  - #27: os botões do sistema (as seis variantes de `hlmBtn`) e a pílula escura dos formulários afundam ao toque. Com movimento reduzido, só escurecem (com a chave). Os controles próprios fora da mesa e os dois hovers que escaparam não foram revistos.
  - #28: o erro da API fica escrito acima do botão em Entrar, Criar conta, Recuperar PIN e Criar PIN (com a chave). As confirmações continuam no aviso e não há cuidado com leitor de tela, como decidido.
  - #41: há dica de Enter em Entrar, Criar conta e Recuperar PIN (com a chave). A confirmação de apagar o playgroup ficou sem corretor, também sem a chave. O puxar-para-atualizar foi decidido que não.
  - #42: o app escreve "E-mail" com hífen em rótulos e frases (com a chave). Algumas mensagens da API ainda dizem "Email", o que vai para o H.2. O diálogo de encerrar em Partidas fica para o pacote Painel, Partidas e Coleção.
- **Decididos que não (Guilherme, 2026-12-08):**
  - #28: confirmações em painel e leitor de tela nos erros.
  - #39: o PIN para leitor de tela. Os chips abaixo de 24 px e o remover de 28 px ficam para o redesign.
  - #41: puxar-para-atualizar.
- **#29, parcial (H.2, 2026-12-09):** com a chave, o painel espera a lista de partidas antes de desenhar, e o cartão "Mesa aberta" não empurra mais nada. O CLS foi de 0,23 para 0. A carga das listas, que ainda vêm inteiras, fica no pacote Painel, Partidas e Coleção.

## Pacote Painel, Partidas e Coleção (2026-12-09)
Em produção desde 2026-12-09 (virada no PR #13, afe150c, conferida no celular). O desenho está em [painel-partidas-colecao.md](painel-partidas-colecao.md). A chave `painelPartidas` e o caminho antigo saíram do código no mesmo dia. O plano foi removido e pode ser recuperado por `git log --diff-filter=D -- .claude/plan/painel-partidas`.

**Resolvidos:**
- **#29:**
  - O Painel baixa cerca de 22 kB em vez dos 53 kB do histórico inteiro.
  - Partidas abre com 20 partidas e cresce por "Mostrar mais", com os filtros de resultado e de comandante aplicados pela API.
  - A grade da Coleção desenha 60 cartas por vez. No build de produção, abrir a Coleção com cache caiu de 205–339 ms para 90–144 ms.
- **#33:** o seletor de deck põe o nome sozinho na primeira linha. Na linha de partida, o comandante e a duração ficam à vista, e o "de {dono}" é o primeiro a ser cortado.
- **#36:** sem partida encerrada, o Painel mostra "—" e "Termine uma partida para ver". O rótulo passou a "Aproveitamento", e o placar sai por extenso.
- **#40:** as iniciais com emoji usam o caractere inteiro, e o Ranking e outras telas usam o plural certo.

**Parcial:**
- **#42:** o diálogo de encerrar em Partidas tem "Encerrar partida" como botão principal, Cancelar discreto e "Encerrando…" durante o envio. Continua pendente o "Email" que algumas mensagens da API ainda escrevem.

**Decididos por Guilherme no H.2 e no H.3 (2026-12-09):**
- Ficam como estão:
  - a frase de hoje na lista vazia do Painel;
  - o corte "de {dono}" no seletor;
  - o raio de 14 px no Encerrar.
- Encerrar pela lista volta às 20 mais recentes.
- A Sequência tem teto de 50.
- O placar do Deck da vez conta pelo deck (`deck_id`), não pelo nome do comandante.

## Validação da Fase 4 (2026-12-09)
Avaliação completa em [avaliacao-fase4.md](avaliacao-fase4.md). Telas avaliadas: Mesa, Nova partida, Painel, Partidas, Coleção e Entrada, no app local em 375x812, com a conta qa0. Leitor de tela ficou fora, como decidido.

- **Críticos abertos:** nenhum. O #11 foi decidido que não (2026-12-08).
- **Maiores abertos:**
  - #21, o ouro com quatro papéis;
  - #23, o contraste: `--text-faint` está em 2,84:1 e `--foreground-subtle` em 3,65:1.
  - Os dois são do sistema visual (Onda 5) e entram na Fase 5.
- **Rebaixados para menor:**
  - #8: nenhum texto da mesa fica abaixo de 12px, e o assento é identificado pelo comandante.
  - #9: o nome do comandante quebra em duas linhas no assento.
  - #27: os botões do sistema e a mesa afundam ao toque. Ficam abertos:
    - os controles próprios fora da mesa (chips, abas, seletores e interruptor da Nova partida);
    - duas regras de hover sem portão de mouse (`styles.css:832` e `:1034`).
- **Novos:**
  - **#62:** na mesa de 6, a moeda do turno cobre parte do nome do comandante no assento do meio. Menor.
  - **#63:** as linhas de partida 4Fun e sem vencedor não mostram a data, porque o selo ocupa o lugar dela. Menor.

**Corrigidos depois da validação (2026-12-09), a pedido de Guilherme:**
- **#27:**
  - Os controles próprios das telas avaliadas ganharam a classe `.press` e passam a afundar ao toque como os botões do sistema. São eles: chips de filtro, abas, botões de filtro, grade e resumo da Coleção, seletores de jogador e de deck, Remover, Adicionar jogador, 4Fun e Primeiro turno.
  - As duas regras de hover que estavam soltas foram para trás do portão de mouse.
- **#62:** nos assentos do meio da mesa de 5 e 6, o conteúdo desce para longe da ficha do turno, e o nome do comandante sai de baixo dela.
- **#63:** a linha encerrada mostra a data sempre. O selo 4Fun ou "Sem vencedor" fica acima dela.
- **"Email" nas mensagens da API:** já estava corrigido em 621cbe5 (MTG). O registro do backlog estava atrasado.

## O que proteger
- O login entra sozinho no sexto dígito, aceita colar e oferece o código do e-mail.
- O cadastro pede só nome e e-mail e explica o PIN antes de pedir.
- Erros de campo aparecem ao lado do campo, depois que a pessoa passou por ele.
- O assento como placa com halo de mana, a arte do comandante e o numeral que escala com a placa.
- A variação acumulada ao lado da vida, o eliminado apagado no lugar, a confirmação do reinício.
- O gesto de voltar do sistema não tira ninguém da mesa.
- A escolha lado a lado quando a mesa salva e a do celular divergem.
- Movimento reduzido coberto; pinça liberada fora da mesa; `dvh`, campos de 16px e `interactive-widget` já certos.
