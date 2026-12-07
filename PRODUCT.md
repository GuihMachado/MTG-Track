# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

PWA instalável (Angular 21, zoneless, SSR, service worker), usado sobretudo no celular em cima da mesa de jogo e também no desktop, onde ganha menu lateral e mestre-detalhe a partir de 1024px. O app instalado abre em tela cheia.

## Users

**Primário: a mesa de Commander recorrente.** Grupos de 3 a 6 pessoas que jogam Magic: The Gathering no formato Commander/EDH presencialmente, com frequência (semanal, quinzenal), com regras da casa combinadas de boca e uma rivalidade que nada registrava. Durante a partida, um celular fica na mesa ao lado das cartas e é tocado por várias pessoas, de vários lados, com uma mão, enquanto jogam. Depois da partida, cada jogador abre o próprio celular para ver histórico, ranking e estatísticas do grupo.

**Alcance (decidido em 2026-12-06): aberto ao público.** O app nasceu para um grupo (a Magicria) e hoje atende outras mesas por playgroup; daqui para frente, qualquer mesa de Commander precisa conseguir encontrar o app, entrar e usar sozinha, sem depender de convite de quem já está dentro.

**Secundário:** o jogador avulso que só consulta cartas em português, organiza a coleção ou imprime proxies. Usa esses módulos e ignora o resto.

**Fora do público:** torneios oficiais, lojas, jogo online (o app não conhece o estado do tabuleiro, só o placar) e coleção/preço como atividade principal.

## Product Purpose

Substituir a papelada e as gambiarras da mesa (caderninho de vidas, planilha de quem ganhou, print da banlist no grupo do WhatsApp, um contador de vida diferente em cada celular) por um lugar único que é, ao mesmo tempo:

- **durante a partida, o tabuleiro digital**: vidas, veneno, contadores, dano de comandante, turnos, cores e arte dos assentos;
- **depois da partida, o registro**: quem venceu, com qual comandante e deck, quanto durou, e como isso mexe no ranking e nas estatísticas do grupo.

Sucesso é a mesa inteira usar um celular só durante o jogo, sem perder a partida por recarga ou troca de aparelho, e o grupo voltar ao app depois para discutir o placar.

## Positioning

Não é contador de vida avulso nem simulador: é o **companheiro de mesa com memória do grupo**. A mesma tela que conta a vida grava a partida dentro do playgroup, então o histórico e o ranking existem sem ninguém anotar nada. Em volta disso, o que a mesa já fazia por fora: as Regras da Casa e a banlist própria, os proxies impressos em tamanho real, a coleção com decks e a consulta de cartas em português.

## Operating Context

- **A mesa:** celular deitado entre os jogadores, telas giradas para cada assento (até 6), toques rápidos e repetidos, luz de ambiente variável, sessão de horas. A tela fica acesa (Wake Lock) e a partida sobrevive a recarga, rotação e ao celular de outra pessoa (mesa salva no servidor a cada 10 minutos e por botão).
- **Ritual da partida:** montar a mesa (jogadores, deck próprio ou emprestado, comandante escolhido da Scryfall, 4Fun ou não), jogar, encerrar escolhendo o vencedor ou fechar sem vencedor.
- **Mesa centrada no assento (atrás da chave `?mesa=nova` até a virada):** cada jogador registra no próprio assento vida, contadores (deslize na direção dele) e dano de comandante (deslize de lado); o assento fica fora sozinho no letal; o vencedor é escolhido tocando no assento dele; o menu da mesa fica só com o que é de todos. Sem rede, a mesa abre do celular e o encerramento espera a rede.
- **Depois:** home com estatísticas, histórico de partidas, ranking do playgroup, estatísticas por deck e confrontos.
- **Playgroup:** a mesa com quem se joga; uma pessoa pode estar em vários e troca pelo seletor. Dado de jogo pertence ao playgroup; dado de cartas pertence à pessoa.
- **Entrada:** cadastro com nome e e-mail, PIN de 6 dígitos (PIN temporário por e-mail), sessão que se renova no app instalado.

## Capabilities and Constraints

- **Partida:** 2 a 6 jogadores; vida inicial 40 (configurável), veneno letal em 10, dano de comandante letal em 21; contadores de energia, experiência, tesouro e radiação; turnos; troca de assentos; sorteios (d20, d6, moeda, quem começa); encerra uma vez, com vencedor entre os jogadores ou sem vencedor.
- **4Fun:** entra no histórico e nas estatísticas pessoais, fica fora do ranking.
- **Fechada sem vencedor:** entra no histórico com a marca "Sem vencedor · fora do ranking"; fica fora do ranking e das estatísticas.
- **Ranking:** só partida encerrada conta; jogador sem vitória continua listado.
- **Comandante sempre escolhido da Scryfall**, nunca texto livre.
- **Cartas:** Scryfall para dados e imagens; impressão em PT-BR quando existe, senão tradução do oráculo via DeepL com glossário; preços em dólar.
- **Coleção e decks:** coleção por edição, importação de listas, decks com progresso de cartas.
- **Proxies:** PDF em 63×88 mm exatos, A4 ou Carta.
- **Regras da Casa:** documento e banlist por playgroup, editáveis por membros.
- **Playgroups:** dono, admin e membro; convite por link que funciona deslogado; atrás da chave `PLAYGROUPS_ENFORCED` na API.
- **Técnico:** front Angular 21 + Spartan (helm/brain) + Tailwind 4 na Vercel; API Node/Express + PostgreSQL no Render; erros de negócio como 500 com `{ message }` (exceções em auth, partida e playgroup).
- **Idioma:** só PT-BR (decidido em 2026-12-06). Texto de carta em inglês aparece apenas como fallback quando não há impressão nem tradução.
- **Em aberto:** como uma mesa nova descobre o app e entra sem convite, agora que o alcance é público.

## Brand Commitments

- **Nome:** MTG Track.
- **Não usar marcas da Wizards of the Coast** (símbolo, logo) como identidade do produto; o ícone do app é próprio.
- **Vocabulário de jogo em português da comunidade:** mesa, assento, comandante, playgroup, 4Fun, proxy, Regras da Casa, banlist.
- **Termos de Magic seguem o oráculo**; nada de tradução literal de termo de regra (por isso o glossário do DeepL).

## Evidence on Hand

- Grupo real em uso: a Magicria, o playgroup de origem.
- Dados de carta e imagens vêm da Scryfall; símbolos de mana do `mana-font`.
- Não há depoimentos, números de usuários, imprensa nem casos publicados. Futuras telas não devem inventar nenhum deles.

## Product Principles

1. **A mesa vem primeiro.** Qualquer coisa que atrapalhe a partida ao vivo (um toque perdido, um zoom acidental, uma tela que apaga, um estado que some) é defeito, não detalhe.
2. **Registrar sem pedir.** O histórico nasce do uso da mesa; ninguém deve anotar à parte o que o app já viu.
3. **Dado tem dono declarado.** Dado de jogo é do playgroup e só seus membros veem; dado de cartas é da pessoa. Toda feature nova diz de que lado fica.
4. **Verdade da carta, não palpite.** Comandante e cartas vêm da Scryfall; quando o português não existe, o app diz que é tradução ou inglês, em vez de fingir.
5. **Entrar sozinho.** Uma mesa nova precisa conseguir começar sem ajuda de quem já usa o app.

## Accessibility & Inclusion

- Zoom por pinça liberado no app inteiro e travado só na mesa, onde dois dedos são toques de jogo.
- Movimento reduzido respeitado: toda animação tem versão sem movimento ou só com opacidade.
- Anel de foco visível com teclado; no toque (`pointer: coarse`) o anel não aparece.
- A mesa é lida de vários ângulos e distâncias: numeral grande, contraste alto, cor de mana como luz e nunca como único portador de informação.
