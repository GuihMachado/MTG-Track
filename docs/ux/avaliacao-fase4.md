# Mesa, Nova partida, Painel, Partidas, Coleção e Entrada depois da Fase 4

## Veredito de padrões manipulativos
Limpo. Nenhum padrão do catálogo aparece nas telas avaliadas. O 4Fun explica o que muda ("Entra no histórico, fica fora do ranking."), o encerramento abre sem vencedor marcado e nada pressiona a pessoa a jogar mais.

## Problemas por prioridade

### Maior

**O texto de apoio continua abaixo do contraste mínimo**
- **O que acontece:**
  - `--text-faint` dá 2,84:1 sobre o fundo e `--foreground-subtle` dá 3,65:1, medidos no app local em 375x812.
  - Os dois aparecem em textos que a pessoa precisa ler: o "Assento 1" da Nova partida, a data "Há 3h" das linhas de partida (em 11px) e o rótulo dos cartões do Painel.
- **Por que importa:** à noite, com o celular no meio da mesa e o brilho baixo, quem olha de lado não lê a data nem o rótulo do assento.
- **Viola:** WCAG 1.4.3 Contraste; estética e design minimalista (a hierarquia é feita apagando o texto em vez de ordená-lo).
- **Mudança:** fazer a hierarquia do texto secundário por tamanho e peso, com todo texto legível acima de 4,5:1. A mudança entra com o novo sistema visual.

**O ouro ainda faz quatro papéis**
- **O que acontece:** a mesma cor marca a moeda do turno, a seleção, a mesa aberta no Painel e o selo 4Fun. O âmbar de vida baixa fica vizinho do anel de ouro do vencedor.
- **Por que importa:** a cor deixa de dizer alguma coisa. Quem procura "o que está selecionado" ou "quem venceu" tem que ler o texto em vez de bater o olho.
- **Viola:** consistência e padrões.
- **Mudança:** dar ao ouro um papel só e mover os outros três para cores ou formas próprias, junto com o novo sistema visual.

### Menor

**Os controles próprios fora da mesa não respondem ao toque**
- **O que acontece:**
  - Afundam ao toque: os botões do sistema, a pílula escura e tudo que está na mesa.
  - Não dão nenhum retorno: os chips de filtro de Partidas, as abas Cartas, Coleções e Decks, os botões de filtro e de grade da Coleção, os seletores de jogador e de deck, Remover, Adicionar jogador, o interruptor 4Fun e o Primeiro turno da Nova partida.
  - Duas regras de hover seguem sem o portão de mouse (`styles.css:832` no campo de vidro e `styles.css:1034` na pílula escura). Por isso, no toque, a cor do hover fica presa depois de soltar o dedo.
- **Por que importa:** no celular, o toque sem retorno parece não ter pegado, e a pessoa toca de novo. Na Nova partida, isso abre e fecha o seletor.
- **Viola:** visibilidade do estado do sistema.
- **Mudança:** dar aos controles próprios o mesmo afundar dos botões do sistema e pôr as duas regras de hover atrás do portão de mouse.

**Na mesa de 6, a moeda do turno cobre parte do nome do comandante**
- **O que acontece:** na mesa de 6, o halo da moeda central cobre as letras do meio de "Kenrith, the Returned King" no assento à direita do centro. A pessoa lê "the ‿urned King".
- **Por que importa:** o nome do comandante é como a mesa identifica cada assento, e é justamente o assento do meio que fica ilegível.
- **Viola:** estética e design minimalista; prevenção de erros (a pessoa identifica o assento errado).
- **Mudança:** reservar no assento do meio a área da moeda e quebrar o nome do comandante antes dela.

**Partidas 4Fun e sem vencedor perdem a data na lista**
- **O que acontece:** na linha de partida, o selo "4Fun" e o "Sem vencedor · fora do ranking" ocupam o lugar da data (`match-card.component.html:41–48`). Nessas linhas, "Há 2d" não aparece.
- **Por que importa:** a lista vai da mais recente para a mais antiga. Quem procura "a partida de sábado" perde a referência justamente nas partidas 4Fun, que são as das noites sem ranking.
- **Viola:** consistência e padrões; reconhecer em vez de lembrar.
- **Mudança:** mostrar a data em toda linha e pôr o selo ao lado do comandante.

## O que proteger
- **Encerrar:** abre sem vencedor marcado, e fechar sem vencedor é uma saída de primeira classe.
- **Assento:** se identifica pelo comandante. Nenhum texto da mesa fica abaixo de 12px.
- **Dano de comandante e encerrar** ficam no próprio assento, e a rosca não põe Encerrar ao lado de Turno.
- **Rosca:** a fatia Gestos ensina o que só se faz com gesto. Nada aparece sozinho.
- **"Reutilizar mesa anterior"** monta a mesa de toda noite com um toque.
- **Painel:**
  - o cartão "Mesa aberta" diz quantas são, desde quando e com quais comandantes;
  - "Voltar à mesa" é a ação principal.
- **Partidas:**
  - cresce por "Mostrar mais";
  - os filtros valem para o histórico inteiro;
  - a lista guarda a posição ao voltar do detalhe.
- **Coleção:** desenha as cartas aos poucos e abre rápido mesmo com centenas de entradas.
- **Entrada:**
  - o cabeçalho nasce certo;
  - o login entra sozinho no sexto dígito;
  - o erro da API fica escrito acima do botão.
