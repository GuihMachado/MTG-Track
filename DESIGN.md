---
name: MTG Track
description: Companheiro de mesa de Commander, com placas suspensas no escuro e cor de mana como luz.
colors:
  gold-accent: "#E6C77F"
  gold-accent-paper: "#8A6A2E"
  price-trophy: "#F2DCA8"
  arcane-state: "#7C5CFF"
  arcane-state-soft: "#CBBEFF"
  arcane-state-paper: "#5B3AD1"
  mana-white: "#F3EAD3"
  mana-blue: "#2E6FD1"
  mana-black: "#1E1C22"
  mana-black-light: "#786E8C"
  mana-red: "#D63B2F"
  mana-green: "#2F9E5E"
  mana-colorless: "#9AA3AE"
  void: "#06050B"
  void-deep: "#08060E"
  plate-top: "#191527"
  plate-bottom: "#100E1B"
  plate-alt-top: "#171327"
  plate-alt-bottom: "#110F1C"
  seat-plate-top: "#141224"
  seat-plate-bottom: "#0D0B17"
  sidebar-ink: "#0A0810"
  hairline: "rgba(255, 255, 255, 0.07)"
  hairline-strong: "rgba(255, 255, 255, 0.16)"
  glass-panel: "rgba(21, 18, 34, 0.78)"
  glass-field: "rgba(255, 255, 255, 0.055)"
  text-primary: "#EDEAF5"
  text-muted: "#9A93AE"
  text-subtle: "#6B6483"
  text-faint: "#5A5470"
  pill-ink-top: "#1E1B29"
  pill-ink-bottom: "#121019"
  paper: "#FAF8FF"
  paper-deep: "#F1EEF9"
  paper-ink: "#16131F"
  success: "#34D39E"
  warning: "#F5B454"
  danger: "#FF6B85"
  info: "#5FC8F5"
typography:
  numeral:
    fontFamily: "'Grenze Gotisch', 'Iowan Old Style', Georgia, serif"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0"
    fontFeature: "'tnum'"
  display:
    fontFamily: "'Grenze Gotisch', 'Iowan Old Style', Georgia, serif"
    fontSize: "2.75rem"
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: "0"
    fontFeature: "'tnum'"
  headline:
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
  body-lg:
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'JetBrains Mono', ui-monospace, 'Cascadia Mono', monospace"
    fontSize: "0.625rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.16em"
  data:
    fontFamily: "'JetBrains Mono', ui-monospace, 'Cascadia Mono', monospace"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.45
    fontFeature: "'tnum'"
rounded:
  sm: "0.625rem"
  control: "12px"
  md: "0.875rem"
  lg: "1.125rem"
  xl: "1.25rem"
  plate: "1.375rem"
  pill: "999px"
spacing:
  seat-gap: "10px"
  gutter-mobile: "1rem"
  gutter-tablet: "1.5rem"
  gutter-desktop: "2rem"
  content-max: "1120px"
  sidebar: "248px"
components:
  button-primary:
    backgroundColor: "{colors.pill-ink-bottom}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "42px"
  cta-pill:
    backgroundColor: "{colors.pill-ink-bottom}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.pill}"
    height: "56px"
    width: "340px"
  plate-button:
    backgroundColor: "{colors.plate-bottom}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.control}"
    size: "38px"
  chip-filter:
    backgroundColor: "{colors.glass-field}"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "38px"
  chip-filter-on:
    textColor: "{colors.text-primary}"
  chip-small-on:
    textColor: "{colors.arcane-state-soft}"
    rounded: "{rounded.pill}"
    height: "30px"
  field-well:
    backgroundColor: "{colors.glass-field}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "50px"
  well:
    backgroundColor: "{colors.glass-field}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "42px"
  plate:
    backgroundColor: "{colors.plate-bottom}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.plate}"
  segmented-tab-on:
    backgroundColor: "{colors.plate-bottom}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    height: "38px"
  sidebar-item:
    textColor: "{colors.text-muted}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "42px"
  sidebar-item-active:
    backgroundColor: "{colors.plate-alt-bottom}"
    textColor: "{colors.text-primary}"
  seat:
    backgroundColor: "{colors.seat-plate-bottom}"
    textColor: "{colors.text-primary}"
    typography: "{typography.numeral}"
    rounded: "{rounded.plate}"
---

# Design System: MTG Track

## Overview

**Creative North Star: "Levitação"**

Toda superfície do MTG Track é uma placa escura suspensa sobre um vazio mais escuro ainda, e a única luz da cena vem das cores de mana dos jogadores. O app foi feito para ficar deitado no meio da mesa, durante horas, sob luz de ambiente qualquer, lido de cabeça para baixo por quem está do outro lado. Por isso a profundidade não é enfeite: é o que separa um assento do outro e um controle do fundo sem precisar de linha cinza nem de bloco de cor.

O sistema é a segunda camada sobre o Grimório, que deu as cores e as três fontes. A Levitação acrescentou profundidade, luz e movimento e se resume em três leis: nada encosta no fundo; cor de mana é luz, não tinta; tipografia sóbria, com o gótico reservado ao numeral. A densidade é de app de uso, não de vitrine. Os controles têm 38 a 56px de altura, as listas são placas empilhadas e a ação principal é sempre uma pílula escura.

O que ficou para trás, por decisão já tomada: o roxo arcano como cor de ação (rodada 2), o vidro branco como botão primário (substituído pela pílula escura) e o ouro como superfície de estado ("sem o amarelo"). O roxo sobrevive só como estado: anel de foco do campo e filtro ligado.

**Key Characteristics:**
- Fundo quase preto (void) e placas com gradiente vertical, borda fantasma de 1px, sombra longa e fio de luz no topo.
- Cor de mana só como halo, borda tingida, sombra colorida e glow do numeral, nunca como preenchimento.
- Ouro como o único acento; roxo só como estado.
- Grenze Gotisch só nos numerais; Inter para tudo que se lê; JetBrains Mono para rótulo em caixa alta.
- Movimento curto e de uma família só: entra subindo 8px em 200ms, e só a pílula de rodapé flutua.
- Tema claro existe como inversão completa: papel lavanda, placa que clareia para baixo e sombra de contato no lugar do fio de luz.

## Colors

Uma paleta de breu violeta com um único fio de ouro, onde a cor viva pertence ao jogo (mana) e não à interface.

### Primary
- **Ouro Pergaminho** (gold-accent): o único acento da interface. Pinta o item ativo do menu lateral (borda e sombra), o texto de link primário, o anel de vencedor na mesa, o badge 4FUN e o brilho do ícone. No papel vira **Ouro Velho** (gold-accent-paper), porque o claro some sobre branco.
- **Ouro de Troféu** (price-trophy): numeral grande de valor na coleção. Mais claro que o acento porque a 26px o acento se perde na placa.

### Secondary
- **Violeta Arcano** (arcane-state): estado, nunca ação. Borda e halo de 3px do campo em foco, fundo a 14–16% do filtro ligado (`.well-btn.on`, `.chip-small.on`) e a sombra da pílula flutuante legada (`--elev-float`). **Lavanda Arcana** (arcane-state-soft) é o texto e o ícone desse estado ligado. No papel, **Violeta Profundo** (arcane-state-paper).

### Tertiary
- **As seis manas** (mana-white, mana-blue, mana-black, mana-red, mana-green, mana-colorless): camada de dados do domínio. Pintam assento, orbe e linha de partida sempre através de canais RGB com alfa livre (`rgb(var(--mana-rgb) / .34)`). O preto como luz não existe sobre placa escura, então o canal de B sobe para **Cinza-Violeta de Breu** (mana-black-light); o hex quase-preto continua para ícone e preenchimento pequeno.

### Neutral
- **Vazio** (void): fundo da home e das listas. **Vazio Fundo** (void-deep): telas de fluxo e a mesa. Os dois descem abaixo de qualquer placa para que a sombra longa tenha onde cair.
- **Placa** (plate-top → plate-bottom): o gradiente de toda placa comum, claro em cima. **Placa Irmã** (plate-alt-top → plate-alt-bottom): linhas dentro de uma placa, para não repetir o tom de quem as contém. **Placa de Assento** (seat-plate-top → seat-plate-bottom): mais funda, porque o halo de mana precisa de escuro para acender.
- **Tinta do Menu** (sidebar-ink): a coluna lateral do desktop, mais escura que a placa, de onde as placas dos itens saem.
- **Fio** (hairline) e **Fio Forte** (hairline-strong): toda borda do app. 1px de luz branca a 7% ou 16%, nunca cinza sólido.
- **Vidro de Painel** (glass-panel) e **Vidro de Campo** (glass-field): painel flutuante translúcido e fundo de campo.
- **Texto** em quatro degraus: text-primary (lavanda quase branca), text-muted, text-subtle e text-faint, este último para rótulo em caixa alta e placeholder.
- **Tinta da Pílula** (pill-ink-top → pill-ink-bottom): o gradiente escuro do botão primário, nos dois temas.
- **Papel** (paper, paper-deep, paper-ink): o tema claro, lavanda e não branco puro.
- **Estados** (success, warning, danger, info): mensagens e alertas, com fundo a 12% via `color-mix`. O âmbar de warning também acende o numeral de vida baixa e letal.

### Named Rules

**The One Gold Rule.** O ouro é o único acento. Ele marca o que é seu ou o que venceu (item atual, vencedor, troféu) e nunca vira superfície de estado: linha ativa de select, hover de menu e checkbox usam Fio Forte, não ouro.

**The Mana Is Light Rule.** Mana nunca preenche área. Entra como halo no topo, borda tingida, sombra colorida e glow no numeral. Com a placa escura por baixo, o numeral fica claro em qualquer cor, e isso resolveu o contraste do verde e do branco.

**The Violet Is State Rule.** O violeta arcano diz "isto está ligado" ou "isto tem foco". Ele não pinta botão de ação.

## Typography

**Display Font:** Grenze Gotisch (com Iowan Old Style, Georgia)
**Body Font:** Inter (com -apple-system, Segoe UI, Roboto)
**Label/Mono Font:** JetBrains Mono (com ui-monospace, Cascadia Mono)

**Character:** uma gótica de grimório contida ao numeral, ao lado de uma sans neutra que carrega toda a leitura. A mono em caixa alta é a voz das etiquetas, como inscrição técnica na margem.

### Hierarchy
- **Numeral** (700, tamanho calculado pelo assento, line-height 1): o número de vida na mesa. O corpo é `--life-fit`, que cresce e encolhe com a célula, e nome, chips e delta são frações dele.
- **Display** (700, 2.75rem, 1.06): numerais grandes de configuração (vida inicial, contagem).
- **Headline** (600, 1.5rem, 1.2, -0.01em): título de tela. Substituiu o gótico em caixa de título.
- **Title** (600, 1.0625rem, 1.3, -0.01em): título de seção dentro da tela.
- **Body** (400, 0.875rem, 1.45): texto de lista, botão e corpo comum. Campos de login e busca sobem para 15px e 14.5px, e para 16px em tela de toque (o iOS aproxima a tela abaixo disso).
- **Body Large** (400, 1.125rem, 1.6): texto corrido de Regras da Casa e explicações.
- **Label** (500, 0.625rem, 0.16em, caixa alta): rótulo de grupo, de campo e de métrica, sempre em text-faint.
- **Data** (500, 0.875rem, tabular): números de tabela, estatística, preço.

### Named Rules

**The Reserved Gothic Rule.** Grenze Gotisch só aparece em numeral: vida, contadores grandes, números de configuração. Nunca em título, botão ou texto. Quando aparece, é sem tracking, sem caixa alta e com numerais tabulares.

**The Mono Label Rule.** Rótulo em caixa alta com tracking é sempre JetBrains Mono. Inter em caixa alta não existe neste sistema.

**The Tabular Rule.** Todo número que muda na tela (vida, delta, contador, preço) usa numerais tabulares, para a largura não pular a cada toque.

## Layout

Coluna única no celular, com gutter de 16px até 767px, 24px até 1023px e 32px acima, e conteúdo limitado a 1120px. A partir de 1024px, nas telas logadas, entra o menu lateral fixo de 248px, e a largura dele é uma variável (`--shell-left`) que empurra o conteúdo, a barra do topo e as pílulas fixas. Assim a pílula de rodapé se centraliza no conteúdo e não na janela. Listas com detalhe viram mestre-detalhe por rota filha no desktop.

A mesa é a exceção ao fluxo de página: ocupa a tela inteira, numa grade de duas colunas com 10px entre assentos. Com número ímpar de jogadores, um assento ocupa a linha inteira, e cada assento gira o próprio conteúdo para o jogador sentado daquele lado.

As bordas respeitam as áreas seguras (`--safe-top/right/bottom/left`): o header soma a área do topo à altura, a pílula de rodapé fica acima da barra de gestos e as folhas inferiores somam a área de baixo ao padding. A camada de z é uma escada nomeada: raised 10, fab 15, overlay 20, modal 30, toast 40, header 50. A pílula fixa fica abaixo de véu, folha e modal.

## Elevation & Depth

Sistema em camadas, com sombra estrutural: a profundidade é o que organiza a tela. Cada placa leva o mesmo par, uma sombra longa e difusa que cai para baixo com espalhamento negativo e um fio de luz `inset` de 1px no topo. O fundo é sempre mais escuro que qualquer placa, então a sombra tem onde cair. No tema claro o par se inverte: o fio de luz some e a sombra vira sombra de contato curta.

### Shadow Vocabulary
- **Placa Irmã** (`box-shadow: 0 10px 20px -12px rgba(0,0,0,.9), inset 0 1px 0 rgba(255,255,255,.05)`): linha dentro de lista, aba ativa do segmented.
- **Placa** (`box-shadow: 0 20px 40px -20px rgba(0,0,0,.95), inset 0 1px 0 rgba(255,255,255,.07)`): card, cabeçalho de tela, linha de lista principal.
- **Placa Alta** (`box-shadow: 0 26px 50px -22px rgba(0,0,0,.98), inset 0 1px 0 rgba(255,255,255,.08)`): diálogo, folha, painel de vidro.
- **Pílula** (`box-shadow: 0 18px 30px -10px rgba(0,0,0,.95), 0 6px 14px -4px rgba(0,0,0,.7), 0 0 0 1px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.1)`): o botão primário. O contorno escuro de 1px separa a pílula quando ela cai sobre outra placa.
- **Assento** (`box-shadow: 0 18px 34px -18px rgb(var(--mana-rgb) / var(--shadow-a)), 0 12px 28px -14px rgba(0,0,0,.95), inset 0 1px 0 rgba(255,255,255,.09)`): a sombra da placa tingida pela mana do jogador.
- **Poço** (`box-shadow: inset 0 1px 2px rgba(0,0,0,.4)`): o campo de texto afunda.

### Named Rules

**The Nothing Touches the Ground Rule.** Toda superfície é placa suspensa: gradiente claro em cima, borda fantasma, sombra longa e fio de luz. Uma superfície chapada encostada no fundo é defeito.

**The Sink and Float Rule.** O campo afunda (sombra interna) e o botão levita (sombra longa). É esse par que dá a hierarquia de um formulário, sem precisar de cor.

**The One Floater Rule.** Só a pílula de rodapé flutua de verdade (`floaty`, 5px em 6s). Nenhum outro elemento em repouso se move.

## Shapes

Cantos macios e consistentes: a escala subiu um degrau em relação a superfície chapada porque placa suspensa pede canto mais suave. Placa grande e assento usam 22px (1.375rem); controles quadrados (botão de placa, poço de busca, item de menu) usam 12px; campo de login, 14px; aba e botão de linha, 10px. Tudo que é ação principal ou filtro é pílula completa (999px). A arte da carta recorta em 4.75% do lado, a proporção do canto de uma carta real.

Bordas são sempre 1px de luz translúcida, nunca linha sólida. A única borda colorida é a do assento, tingida pela mana com alfa controlado.

## Components

### Buttons
Peso e acabamento de objeto físico: a ação principal é uma pílula escura que levanta da placa.
- **Shape:** botão de linha com canto de 10px (0.625rem) e 42px de altura; ação de tela cheia em pílula completa com 56px.
- **Primary:** gradiente de Tinta da Pílula, borda branca a 12%, texto quase branco e a sombra Pílula. A mesma tinta no tema claro, porque é a única forma de a ação se ler sobre papel.
- **Hover / Focus:** sobe 1px e clareia o gradiente, só com mouse. O foco é um contorno branco de 2px com 2px de afastamento; no toque o anel não aparece.
- **Pressed:** volta ao lugar; a pílula de rodapé encolhe para 0.99 com `scale`, que convive com a flutuação.
- **Disabled:** gradiente mais apagado, borda a 8%, texto a 80% e sombra rasa, sem animação.
- **Secondary / Outline:** placa rebaixada (branco a 3% com fio), sobe 1px no hover. **Ghost:** sem fundo, Fio no hover. **Destructive:** fundo danger a 60% no escuro.
- **Plate button:** quadrado de 38px em placa, canto de 12px, para voltar e ações de cabeçalho; ao tocar, acende com `brightness(1.2)`.

### Chips
- **Style:** pílula de 38px (filtro de faixa única) ou 30px (filtro em duas linhas), fundo branco a 3–4%, Fio Forte e texto muted.
- **State:** o filtro de faixa ligado vira vidro branco (14% de fundo, 34% de borda, texto claro). O chip pequeno ligado e o botão de filtro ligado são o único lugar do violeta: fundo a 16%, borda a 45% e texto Lavanda Arcana.

### Cards / Containers
- **Corner Style:** 22px na placa grande, 18–20px em cards menores.
- **Background:** gradiente Placa; linhas dentro dela em Placa Irmã; mini-cartões dentro de outra placa em placa rebaixada, sem sombra.
- **Shadow Strategy:** Placa para card, Placa Alta para diálogo e folha (ver Elevation & Depth).
- **Border:** Fio de 1px.
- **Painéis flutuantes** (select, menu, popover, autocomplete): Vidro de Painel com `blur(18px) saturate(140%)`, Fio Forte e Placa Alta; sem suporte a desfoque, caem na placa opaca.

### Inputs / Fields
- **Style:** poço de 50px no login e de 42px em busca e controle de tela, branco a 3% com borda `--input` (branco a 9%) e sombra interna. Campos helm usam Vidro de Campo com `blur(10px)`.
- **Focus:** borda Violeta Arcano e halo de 3px a 18%; o ícone do campo passa a lavanda.
- **Error:** fundo danger a 5%, borda danger a 55% e mensagem de 12.5px embaixo, com `aria-invalid`. Erro de validação fica no campo, erro da API vai para o toast.
- **Password:** pontos em mono 17px com tracking 0.22em, e o olho tem alvo de 44px sem engordar o poço.

### Navigation
- **Mobile:** header transparente com altura somada à área segura e menu em folha.
- **Desktop (≥1024px):** coluna fixa de 248px em Tinta do Menu, com rótulos de grupo em Label. O item tem 42px e não tem placa em repouso; o hover clareia 5% (só com mouse). O item da tela atual vira Placa Irmã com borda de ouro a 42%, sombra dourada e ícone em ouro: o único lugar onde o ouro marca navegação.
- **Segmented:** trilho rebaixado com 4px de respiro; a aba ativa vira placa com Placa Irmã.

### Assento da mesa (signature)
A peça que define o app. Placa de 22px em Placa de Assento, com a mana do jogador em quatro camadas derivadas de um só canal RGB: halo radial nascendo do topo da célula (a luz vem da mesma direção para todos, o que os lê como objetos físicos), borda tingida, sombra colorida e glow no numeral gótico. A arte do comandante fica sob o halo. Ao tocar na zona de vida, a placa afunda para 0.985 e acende 12%. Vida baixa e letal acendem o numeral em âmbar; o jogador eliminado afunda, perde o halo e pulsa em vermelho uma vez; o vencedor ganha anel de ouro de 3px e sombra dourada. Os deltas de vida e dano de comandante flutuam sobre o assento por 2.5s antes de sair.

### Movimento
Uma família só. O que entra sobe 8px e ganha opacidade em 200ms ease-out, e listas entram em escada de 28ms que para no sexto item. A troca de tela usa View Transitions com a mesma curva. Algo que já está na tela e muda de lugar (troca de assentos) usa a curva ease-in-out (`cubic-bezier(0.77, 0, 0.175, 1)`) em 280ms. Toques respondem em 100–150ms. Com movimento reduzido, toda animação vira nada ou só opacidade.

## Do's and Don'ts

### Do:
- **Do** montar toda superfície nova como placa: gradiente vertical claro em cima, borda Fio de 1px, sombra Placa e fio de luz no topo.
- **Do** passar a cor de mana como canal RGB (`rgb(var(--mana-rgb) / alfa)`) e usá-la em halo, borda, sombra e glow.
- **Do** usar a pílula escura (`.btn-primary`, `.cta-pill`) para a ação principal, nos dois temas.
- **Do** escrever rótulo em caixa alta em JetBrains Mono 10px com tracking 0.16em, na cor text-faint.
- **Do** usar numerais tabulares em todo número que muda.
- **Do** colocar todo `:hover` atrás de `@media (hover: hover) and (pointer: fine)` e dar a cada controle tocável um estado de pressão.
- **Do** usar `--safe-*` em qualquer elemento fixo nas bordas da tela.
- **Do** dar a toda animação uma versão para movimento reduzido.
- **Do** pintar a cor de um `ng-icon` por `--ng-icon__color`, não por `color`.

### Don't:
- **Don't** preencher área com cor de mana: nem fundo de assento, nem botão, nem faixa.
- **Don't** usar o ouro como superfície de estado (linha ativa, hover, seleção); para isso existe o Fio Forte.
- **Don't** pintar botão de ação em violeta arcano nem em vidro branco.
- **Don't** usar Grenze Gotisch fora de numeral, nem com tracking ou caixa alta.
- **Don't** usar borda cinza sólida; borda é sempre luz translúcida de 1px.
- **Don't** deixar superfície chapada encostada no fundo.
- **Don't** fazer mais nada flutuar em repouso além da pílula de rodapé.
- **Don't** escrever `shadow-elev-*` ou `bg-*` do Tailwind por cima de uma classe de componente com estado: o utilitário entra sem camada e desmancha o estado.
- **Don't** usar marca, símbolo ou logo da Wizards of the Coast como identidade visual; o ícone do app é a moeda de ouro com losango.
