# Dados extremos e comportamento nativo — fase 1

## Dados extremos

### 1. Nome do jogador na mesa é cortado no meio da letra, sem reticências

- **Severidade:** maior
- **O que acontece:** `.name` é `display: inline-flex` com `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` (`pages/match/life-grid/life-grid.css:167-180`). Num contêiner flex o `text-overflow` não se aplica, então o nome é cortado seco, sem "…". O teto é 92% do lado longo da placa (`life-grid.css:156-165`) com caixa alta, `letter-spacing: 1.6px` e fonte de 10px na mesa de 6 (`life-grid.css:176`; `grid-layout.ts:84-86`). Num celular de 360×640 cabem perto de 22 caracteres: "MAXIMILIANO BARTOLOMEU DE ALBUQUERQUE QA" vira "MAXIMILIANO BARTOLOMEU" cortado no pixel. O nome não tem limite em lugar nenhum: o cadastro e o perfil só pedem mínimo de 3 (`pages/register/register.ts:39`, `pages/profile/profile.ts:70`), e a coluna aceita 255 (`MTG/src/models/user.ts:10`). Inferido do CSS, não visto em aparelho.
- **Por que importa:** o nome é o que diz de quem é cada placa girada. Quando dois jogadores começam igual, o corte esconde justamente a parte que os separa, e a letra comida parece defeito.
- **Mudança:** trocar o `.name` para `display: block` (para a reticência aparecer) e criar um nome de mesa curto, o primeiro nome mais a inicial do sobrenome, com um limite de tamanho igual no cadastro e na API.

### 2. "Quem começa" despeja o nome inteiro no centro da rosca

- **Severidade:** maior
- **O que acontece:** o sorteio do primeiro jogador devolve `seat.name` sem corte (`pages/match/match.ts:634-638`). O centro desenha o texto em 17px quando ele passa de 3 caracteres (`radial-menu/radial-menu.html:77`, `radial-menu.css:358-361`) dentro de um círculo de raio 40 num viewBox de 400 (`radial-geometry.ts:24`). Ali cabem perto de 8 caracteres. "Maximiliano" já vaza do miolo, e "Maximiliano Bartolomeu de Albuquerque QA" atravessa a rosca inteira por cima das fatias, sem nenhum `cut()` (o corte só vale para `caps` e rótulos, `radial-menu.ts:358`, `:381`).
- **Por que importa:** é o resultado que a mesa inteira lê de uma vez para decidir quem joga primeiro. Texto passando por cima das fatias de dado fica ilegível e parece quebrado.
- **Mudança:** o resultado de "Quem começa" passa a mostrar o nome curto da mesa no centro, e a cor do assento entra como halo.

### 3. Rótulos da rosca cortados por contagem fixa, e o caminho do dano perde a vítima

- **Severidade:** maior
- **O que acontece:** todo rótulo de fatia é cortado em 13 caracteres (`radial-menu.ts:101`, `:115`, `:381`), seja nome de jogador (`:272`, `:301`) ou de comandante (`:318`). "Maximiliano Bartolomeu" e "Maximiliano Barbosa" viram o mesmo "Maximiliano…", e "Meren of Clan Nel Toth" vira "Meren of Cla…". No passo ±1 do dano, a legenda `${comandante} → ${vítima}` (`:344`) é cortada em 22 caracteres (`:102`, `:358`). Com "Meren of Clan Nel Toth → Ana", sai "Meren of Clan Nel Tot…", e o nome de quem está levando o dano some. O corte usa `.length` em código UTF-16, não largura: 13 ideogramas não cabem no arco, e 13 letras estreitas desperdiçam espaço.
- **Por que importa:** é na rosca que se registra dano de comandante, que elimina jogador com 21. Confirmar a vítima pelo nome é o que evita registrar dano na pessoa errada, e é exatamente o pedaço que cai.
- **Mudança:** encurtar o comandante pela parte antes da vírgula ou do " of " ("Meren", "Atraxa"), usar o nome curto da mesa para os jogadores e, na legenda do passo, cortar o comandante e nunca a vítima.

### 4. No seletor de deck da nova partida, os símbolos de mana espremem o nome

- **Severidade:** maior
- **O que acontece:** no gatilho e nas opções, `.pips` é `flex: none` (`pages/new-match/deck-select/deck-select.css:128-133`), e o nome com o comandante fica com a sobra (`deck-select.css:73-96`; `deck-select.html:13-26`). Num cartão de assento a 375px, depois da arte de 40px, de 4 a 5 pips, do chevron e dos espaços, o nome fica com uns 70–80px. Resultado: "Atraxa Su…", e o comandante embaixo também cortado. Nada mostra o nome inteiro, nem `title` nem outro lugar.
- **Por que importa:** quem tem dois decks da mesma comandante ("Atraxa Superfriends" e "Atraxa Suco de Veneno") não sabe qual está escolhendo. O deck errado contamina as estatísticas da partida para sempre, porque a partida guarda um retrato do deck.
- **Mudança:** os pips descem para a linha do comandante (ou ficam até 3 com "+2"), e o nome do deck ganha a largura toda, quebrando em até 2 linhas.

### 5. Na linha de partida, o selo "de {dono}" apaga o comandante e a duração

- **Severidade:** maior
- **O que acontece:** na linha de baixo do card de partida (`shared/match-card/match-card.component.html:18-28`), o selo de empréstimo é `flex: none` (`match-card.component.css:119-120`). O `<p>` herda `white-space: nowrap` do `truncate`. Com um dono "de Maximiliano Bartolomeu de Albuquerque" e 5 pips, o selo toma a linha: o comandante (`truncate`) encolhe até zero, e "· 42 min" é empurrado para fora e cortado pelo `overflow: hidden` da linha (`match-card.component.css:15`).
- **Por que importa:** o card é a peça mais repetida do app (início e Partidas), e o comandante é a única informação da linha que diz qual deck foi jogado.
- **Mudança:** o selo passa a encolher com reticências (`min-width: 0`, nome curto do dono) e o comandante ganha prioridade de largura sobre ele.

### 6. O histórico inteiro vem e é desenhado de uma vez

- **Severidade:** maior
- **O que acontece:** `getMatchesByUser` busca todas as partidas com todas as relações, sem `take` (`MTG/src/services/match-service.ts:78-100`). Partidas desenha a lista inteira, cada card com `rise-stagger` (`pages/matches/matches.html:72-78`, `matches.ts:146`). O início baixa o mesmo histórico completo só para mostrar 5 (`pages/dashboard/dashboard.ts:92`, `:181`). Um grupo semanal chega a 300–500 partidas em dois anos.
- **Por que importa:** a tela inicial, que é a primeira coisa aberta antes da mesa, fica mais lenta a cada partida jogada, e quem mais sente é quem mais usa. Em celular antigo, centenas de cards com sombra e gradiente engasgam a rolagem.
- **Mudança:** paginar `/matchs` no servidor (por exemplo 30 por página, com "carregar mais") e dar ao início um endpoint das últimas 5.

### 7. Playgroup sem outros jogadores vira beco sem saída na nova partida

- **Severidade:** maior
- **O que acontece:** o aviso só aparece com a lista vazia (`pages/new-match/new-match.ts:144-147`), e a lista quase nunca está vazia, porque inclui você. Num playgroup recém-criado, com um membro só, o assento 2 só oferece você. "Começar partida" responde "Fulano está em mais de um assento" (`new-match.ts:330-335`). Quando o aviso aparece, ele manda "Cadastre os jogadores", um fluxo que não existe mais (a entrada é por convite), e some com o toast.
- **Por que importa:** é o primeiro uso de quem acabou de criar o grupo. A pessoa não entende por que não consegue começar, e nada na tela aponta para o link de convite.
- **Mudança:** com menos de 2 membros, a nova partida mostra um estado vazio fixo, "Convide a mesa", com o botão de copiar o link do playgroup no lugar dos assentos.

### 8. Mesa de 6 em celular baixo: contadores em várias linhas e vida de 4 dígitos estouram a placa

- **Severidade:** menor
- **O que acontece:** os chips quebram linha (`life-grid.css:236-244`). Numa mesa de 6 com dano de 5 comandantes, veneno e 2 ou 3 contadores, são 9 chips mais o pip de cor, e a 360×640 isso dá 3 linhas. O conteúdo é centralizado numa placa com `overflow: hidden` (`life-grid.css:41-48`), então o nome no topo é o primeiro a ser cortado. O numeral não encolhe com o número de dígitos (`life-grid.css:212-221`): vida de 5 caracteres ("-1000", "12345" de combo de ganho infinito) a 72px passa dos 184px úteis da placa girada e é cortada. Inferido do CSS.
- **Por que importa:** é raro, mas acontece justo nas partidas longas e caóticas de Commander, quando a leitura da mesa mais importa.
- **Mudança:** o numeral reduz o corpo a partir de 4 caracteres, e os chips de dano de comandante se agrupam num só ("⚔ 3 fontes") quando passam de uma linha.

### 9. Nome começando com emoji vira "�" nas iniciais

- **Severidade:** menor
- **O que acontece:** as iniciais saem de `charAt(0)` (`pages/new-match/new-match.ts:265`, `quick-deck-sheet/quick-deck-sheet.ts:53`, `pages/profile/profile.ts:65`, `pages/stats/matchups/matchups.ts:98`, `shared/playgroup/playgroup-choice.ts:25`, `shared/profile/profile.service.ts:29`). Num nome como "🐉 Ju" isso pega meio par substituto e desenha "�" no avatar, na lista de membros e no perfil. O `cut()` da rosca (`radial-menu.ts:115`) pode partir um emoji do mesmo jeito.
- **Por que importa:** nome com emoji é comum em grupo de amigos, e o "�" parece app quebrado, no lugar mais pessoal da tela.
- **Mudança:** uma função única de inicial e de corte por grafema (`Intl.Segmenter`), usada em todos esses pontos.

### 10. Plural fixo: "1 jogos", "Últimas 1 partidas"

- **Severidade:** menor
- **O que acontece:** o ranking escreve "{{ totalMatches }} jogos" e "vitórias" sem olhar o número (`pages/ranking/ranking.html:39`, `:76`). As estatísticas do deck escrevem "Últimas {{ n }} partidas" (`pages/stats/deck-stats/deck-stats.html:79`). O gráfico escreve "${value} partidas" (`shared/win-rate-chart/win-rate-chart.ts:87`). Com 1, sai "1 jogos", "1 vitórias", "Últimas 1 partidas". Outros pontos já tratam o plural (`stats/deck-row/deck-row.ts:45`, `playgroup/manage/manage.html:8`).
- **Por que importa:** contagem 1 é o estado de todo jogador novo e de todo deck novo, ou seja, exatamente a primeira impressão.
- **Mudança:** usar o mesmo padrão singular/plural dos pontos que já acertam, de preferência num pipe único.

### 11. A grade de cartas da coleção desenha tudo de uma vez

- **Severidade:** menor
- **O que acontece:** a vista em lista usa `cdk-virtual-scroll-viewport` (`pages/collection/collection.html:256-259`). A vista em grade faz `@for` sobre todo `visible()` (`collection.html:261-265`), então uma coleção de 2.000 cartas cria 2.000 cards com imagem.
- **Por que importa:** quem alterna para a grade com uma coleção grande trava o celular por segundos, e o comentário da própria tela já registra que 412 linhas engasgam aparelho antigo.
- **Mudança:** virtualizar a grade também (linhas de 2 ou 3 tiles como item do viewport) ou paginar por rolagem.

## Comportamento nativo

### 1. As fatias da rosca não reagem ao toque

- **Severidade:** maior
- **O que acontece:** `.slice` e `.center` só mudam com `:hover` (atrás de `(hover: hover) and (pointer: fine)`) e com `:focus-visible`, e o anel do foco também só vale com `pointer: fine` (`pages/match/radial-menu/radial-menu.css:184-256`, `:305-320`). No celular, tocar uma fatia não muda nada nela até a vista seguinte aparecer. No passo ±1 do dano de comandante, a fatia "+1" fica parada, e só o número do centro anima.
- **Por que importa:** a rosca é a superfície de comando da mesa, usada no meio da partida com pressa. Sem resposta no instante do toque, a pessoa repete o toque e registra dano dobrado.
- **Mudança:** um `:active` em `.slice` e `.center circle` com o mesmo clareamento do hover (100–120ms, `--motion-ease-out`).

### 2. Botões `hlmBtn` não têm retorno de toque

- **Severidade:** maior
- **O que acontece:** as variantes do botão afundam com `active:translate-y-0` (`libs/ui/button/src/lib/hlm-button.ts:19-29`), que só desfaz o `hover:-translate-y-px`. No toque o hover não existe (o `hover:` do Tailwind 4 vem atrás de `@media (hover: hover)`), então o `:active` não muda nada. Isso vale para todo botão de diálogo: "Encerrar Partida", "Cancelar", os da regra da casa, do perfil e do playgroup.
- **Por que importa:** são justamente os botões de confirmação, que decidem coisas irreversíveis. Sem resposta na hora do toque, parece que o toque não pegou.
- **Mudança:** um `:active` real nas variantes (`active:scale-[0.97]` ou `active:brightness-110`), seguindo o padrão do `.cta-pill:active` em `styles.css`.

### 3. Controles próprios sem `:active`, ao contrário do que o comentário global promete

- **Severidade:** maior
- **O que acontece:** `styles.css:524` afirma que "Cada controle já tem o próprio :active", mas não têm: o gatilho e as opções do seletor de deck (`pages/new-match/deck-select/deck-select.css:8-23`, `:169-181`); remover assento, adicionar jogador, interruptor 4Fun e os cartões de ajuste rápido (`pages/new-match/new-match.css:66`, `:120`, `:167`, `:207`); as pílulas de filtro e as abas segmentadas (`styles.css:919`, `:992`); o kebab e o menu dos membros (`pages/playgroup/manage/manage.css:24-29`); o fechar das folhas (`pages/new-match/seat-sheet.css:70-80`); e o "Mostrar" do PIN (`shared/pin-field/pin-field.css:83`). Nenhuma dessas folhas de estilo declara `:active`.
- **Por que importa:** a nova partida inteira é montada por esses controles, e no toque nenhum deles responde. O véu de toque do navegador foi desligado de propósito, então não sobrou nenhum retorno.
- **Mudança:** um `:active` de base em `@layer components` para `button`, `[role='button']` e `[role='option']` (leve escurecimento, 100ms), que cada tela sobrescreve quando quiser.

### 4. Dois hovers escaparam do portão e grudam depois do toque

- **Severidade:** menor
- **O que acontece:** `.btn-primary:hover:not(:disabled)` (`styles.css:1034`) e o `&:hover` do utilitário `glass-field` (`styles.css:832-834`) estão fora de `@media (hover: hover) and (pointer: fine)`. O primeiro pinta todo botão primário em linha. O segundo pinta o fundo de todo input e gatilho de select do spartan.
- **Por que importa:** no celular o campo ou botão tocado fica com a cor de hover até a pessoa tocar em outro lugar, o mesmo efeito "colado" que o passe de 2026-12-06 removeu do resto do app.
- **Mudança:** pôr as duas regras atrás do mesmo `@media (hover: hover) and (pointer: fine)` já usado em todo o resto.

### 5. As folhas da nova partida e do PIN deixam a página de trás rolar

- **Severidade:** menor
- **O que acontece:** as folhas "Emprestar deck", "Novo deck" e "Trocar PIN" são `position: fixed` fora do overlay do CDK (`pages/new-match/seat-sheet.css:4-32`). As listas internas rolam sem `overscroll-behavior: contain` (`lend-sheet/lend-sheet.css:10-14`, `quick-deck-sheet/quick-deck-sheet.css:43-47`), e nada trava a rolagem do corpo. Ao chegar ao fim da lista, ou ao arrastar no véu, a nova partida rola por baixo. A folha de filtros e a de adicionar carta já têm `contain` (`collection/filters-sheet/filters-sheet.css`, `collection/add-card/add-card.css`).
- **Por que importa:** é o comportamento típico de "site", e a pessoa perde o lugar no formulário de assentos quando fecha a folha.
- **Mudança:** `overscroll-behavior: contain` nas listas das folhas, e `overflow: hidden` no corpo enquanto uma folha estiver aberta.

### 6. Segurar o dedo numa partida seleciona o texto da linha

- **Severidade:** menor
- **O que acontece:** o card de partida é uma `div` com `role="link"` (`shared/match-card/match-card.component.html:4-6`), e a lista de controles sem seleção não inclui `[role='link']` (`styles.css:532-545`). O mesmo vale para os `<label>` de escolher o vencedor (`match-card.component.html:57`, `pages/match/match.html:84`). Segurar o dedo numa linha do histórico seleciona "Vitória vs. …" e abre o balão de copiar do iOS.
- **Por que importa:** a linha de partida é o alvo de toque mais repetido do app, e rolar o histórico com o dedo parado por um instante dispara a seleção.
- **Mudança:** acrescentar `[role='link']` e os rótulos de rádio à regra de `user-select: none` / `-webkit-touch-callout: none`.

### 7. A confirmação de apagar playgroup briga com o corretor

- **Severidade:** menor
- **O que acontece:** o campo em que se digita o nome exato do playgroup para apagar (`pages/playgroup/manage/manage-dialog.html:72`), assim como os de criar e renomear (`manage-dialog.html:86`, `playgroup/create-sheet/create-sheet.html:38`), não tem `autocorrect="off"`, `autocapitalize="off"` nem `spellcheck="false"`. A API compara o texto exato (`MTG/src/services/playgroup-service.ts:334`).
- **Por que importa:** o iOS capitaliza a primeira letra e corrige nomes inventados ("Mesa do Kuka" vira "Mesa do Kika"). A confirmação falha com "Digite o nome exatamente" sem a pessoa ter errado nada.
- **Mudança:** desligar autocorreção, capitalização e corretor no campo de confirmação; nos de criar e renomear, só a autocorreção.

### 8. Sem puxar-para-atualizar no app instalado

- **Severidade:** menor
- **O que acontece:** `html, body` têm `overscroll-behavior: none` (`styles.css:562-568`), e o manifesto abre em `fullscreen` (`public/manifest.webmanifest:4-5`), sem barra do navegador. Não existe nenhum gesto ou botão para recarregar o início, Partidas ou o Ranking.
- **Por que importa:** quando outra pessoa encerra a partida no celular dela, o histórico e o ranking de quem já estava com o app aberto ficam velhos, e a única saída é fechar o app à força. Em app nativo, isso se resolve puxando a lista.
- **Mudança:** um puxar-para-atualizar próprio nas listas (início, Partidas, Ranking, Estatísticas) que chame o carregamento da tela, mantendo o `none` na raiz.

### 9. Formulários de entrada sem dica de tecla Enter

- **Severidade:** cosmético
- **O que acontece:** e-mail do login, nome e e-mail do cadastro e do perfil (`pages/login/login.html:42-51`, `pages/register/register.html:33-66`, `pages/profile/profile.html:80-90`) não têm `enterkeyhint`. Os campos de busca já têm `enterkeyhint="search"`.
- **Por que importa:** o teclado mostra um "↵" genérico no lugar de "Próximo" ou "Entrar", e o cadastro, que é o primeiro contato com o app, parece formulário web.
- **Mudança:** `enterkeyhint="next"` nos campos intermediários e `"go"` no último de cada formulário.
