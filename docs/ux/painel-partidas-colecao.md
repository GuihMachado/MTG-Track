# Painel, Partidas e Coleção

Este é o último pacote da Fase 4. Ele reúne o que sobrou do [backlog](backlog.md) nas telas de lista. Os fluxos continuam os mesmos, e este documento descreve só o que muda neles. Os rascunhos estão em [wireframes-painel-partidas-colecao.html](wireframes-painel-partidas-colecao.html).

**Construído em 2026-12-09.** O que se vê está atrás da chave `painelPartidas`, que fica ligada em desenvolvimento e desligada em produção até a virada. Fora da chave, já em produção:
- a API com página e filtros;
- o Painel pedindo só o que mostra;
- a grade da Coleção por lotes;
- o plural e as iniciais;
- o diálogo de encerrar, que cabe em 375 px.

## Decisões de Guilherme (2026-12-09)
- **Partidas cresce por um botão "Mostrar mais" (#29).** A lista abre com as 20 partidas mais recentes, e cada toque traz mais 20. Os filtros passam a ser aplicados pela API, para valerem no histórico inteiro.
- **O Painel de quem ainda não terminou partida mostra traço e uma frase (#36).** As métricas continuam no mesmo lugar, e o painel não muda de forma depois da primeira partida.

## O que muda

### 1. As listas baixam só o que mostram (#29)
- **Painel**
  - Pede as 5 últimas partidas e as mesas abertas, em vez do histórico inteiro.
  - Na prática, são três pedidos:
    - as 6 mais recentes, porque a mesa com encerramento pendente sai antes do corte de 5;
    - as mesas abertas;
    - as partidas do comandante do Deck da vez, que dão o placar dele.
  - A Sequência sai das recentes quando há uma derrota entre elas. Se as 6 não têm derrota, o Painel pede a última derrota e até 50 vitórias e reconta, com teto de 50.
  - Enquanto o placar e a sequência não chegam, o Deck da vez e o cartão Sequência mostram o esqueleto.
  - A tela fica igual à de hoje.
- **Partidas**
  - Abre com as 20 partidas mais recentes.
  - No fim da lista aparece o botão "Mostrar mais", que traz mais 20. Enquanto carrega, o botão diz "Carregando…".
  - Quando não houver mais partidas, o botão some. A lista termina em "Essas são todas as partidas." só se já passou de uma página; um histórico de até 20 termina sem a frase.
  - Os filtros (Todas, Vitórias, Derrotas, 4Fun, Em andamento) e o filtro por comandante que vem das Estatísticas pedem à API só o que casa, sempre 20 de cada vez.
  - Ao voltar do detalhe de uma partida, a lista volta como estava, com as páginas já abertas e a mesma posição.
- **Coleção:** a grade de cartas é desenhada conforme a pessoa rola, como a lista já faz. A tela continua igual.
  - A grade desenha 60 cartas e mais 60 quando o fim se aproxima.
  - Trocar a busca, o filtro ou a ordem volta para as primeiras 60, com a grade no topo.

### 2. Painel sem partida encerrada (#36)
- Nos números, aparece "—" no lugar de 0% e de 0. Embaixo, a frase "Termine uma partida para ver". No Aproveitamento, a frase fica abaixo do medidor vazio, e o cartão fica um pouco mais alto até a primeira partida encerrada.
- Um Deck da vez que só tem mesa aberta não mostra a linha de placar, em vez de "0 vitórias · 0 derrotas · 0%".
- O placar do Deck da vez conta as partidas **do deck** que foi à mesa, e não todas as do mesmo comandante. A decisão é de Guilherme, no H.3 de 2026-12-09.
  - Partidas sem vínculo com deck ficam fora: as anteriores ao "Deck na mesa" e as de decks apagados.
  - Se a partida mais recente do Deck da vez não tem vínculo, não aparece placar.
  - Por isso o número pode não bater com as Estatísticas, que somam por comandante.
- O rótulo "Win rate" passa a "Aproveitamento".
- "12V · 8D · 60%" passa a "12 vitórias · 8 derrotas · 60%", no Deck da vez e no cartão Partidas do desktop.
- A sequência mostra "—" enquanto não houver partida encerrada.

### 3. Plural e iniciais (#40)
- **Plural:** o Ranking diz "1 jogo" e "N jogos", e "1 vitória" e "N vitórias". O mesmo cuidado foi aplicado no detalhe do deck, no estúdio de impressão e na lista de origem.
- **Iniciais:** quando o nome começa por emoji, a inicial usa o primeiro caractere inteiro, e não mais metade dele, que aparecia como "�".
  - Vale para os seis lugares que mostram inicial: perfil, playgroup, Nova partida, deck rápido e confrontos.

### 4. Seletor de deck e linha de partida (#33)
- **Seletor de deck da Nova partida:** o nome do deck ocupa a primeira linha inteira e pode quebrar em duas. Os símbolos de mana descem para a segunda linha, junto com o comandante ou com "de {dono}". Quando falta espaço, o comandante e o "de {dono}" são cortados com reticências.
- **Linha de partida:** o comandante e a duração aparecem sempre. O "de {dono}" vai por último e é o primeiro a ser cortado quando falta espaço.

### 5. Encerrar partida em Partidas (#42)
- O botão de confirmar passa a "Encerrar partida", com só a primeira letra maiúscula, como o título.
- É o botão principal (pílula escura). Cancelar fica discreto.
- Enquanto encerra, o botão diz "Encerrando…".
- Em 375 px, cada linha do diálogo cabe na tela. O nome do jogador ocupa até 65% da linha e quebra se precisar, e o comandante é cortado com reticências. Essa correção vale também fora da chave.

## Estados
| Estado | Onde | O que a pessoa vê | Severidade |
|---|---|---|---|
| Nenhuma partida encerrada | Painel | "—" nos números e "Termine uma partida para ver" | Menor |
| Mais partidas no servidor | Partidas | "Mostrar mais" no fim da lista | Maior |
| Carregando a próxima página | Partidas | O botão diz "Carregando…" e não aceita outro toque | Menor |
| Fim do histórico | Partidas | "Essas são todas as partidas.", depois de mais de uma página | Menor |
| Falha ao carregar mais | Partidas | O botão volta a "Mostrar mais", e o aviso de erro de hoje aparece | Menor |
| Filtro sem resultado | Partidas | O vazio de hoje para o filtro | Menor |
| Voltar do detalhe | Partidas | A mesma lista, com as mesmas páginas e a mesma posição | Maior |

## Textos
| Elemento | Texto visível |
|---|---|
| Botão de página | Mostrar mais |
| Botão carregando | Carregando… |
| Fim da lista | Essas são todas as partidas. |
| Rótulo da taxa | Aproveitamento |
| Número sem partida | — |
| Frase sem partida | Termine uma partida para ver |
| Placar | 12 vitórias · 8 derrotas · 60% |
| Ranking | 1 jogo · 12 jogos |
| Confirmar encerramento | Encerrar partida |
| Encerrando | Encerrando… |

## Fora deste pacote
- **Resíduos da mesa (#44–50) e da montagem (#51–61), incluindo o Primeiro turno (#16, #60):** ficam para Guilherme resolver depois.
- **Chips abaixo de 24 px e remover de 28 px (#39):** ficam para o redesign.
- **Mensagens da API que ainda dizem "Email" (resíduo do pacote Entrada):** ficam no backlog.
