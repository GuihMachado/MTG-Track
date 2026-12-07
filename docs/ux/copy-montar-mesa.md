## Voice and Tone Framework
A voz é a mesma da mesa ([copy-mesa-assento.md](copy-mesa-assento.md)): um jogador do playgroup que organiza a partida. Curta, no vocabulário da comunidade, sem cerimônia. Antes da partida há mais espaço que na mesa, mas a pessoa está com o grupo esperando: o texto diz o que falta e sai do caminho.

**Diz o que falta, no lugar onde falta.** O aviso fica no assento que precisa de atenção, não num toast que some.
- Fazer: "Falta escolher o deck", embaixo do seletor do assento 3.
- Não fazer: "Escolha o jogador e o deck de cada assento antes de começar."

**Começa pelo que está a salvo.** Sem rede ou com erro, a primeira coisa é o que não se perdeu.
- Fazer: "Sem conexão. Nada foi perdido: toque de novo quando a rede voltar."
- Não fazer: "Erro ao iniciar partida."

**Convida, não manda.** O playgroup vazio é um começo, não um erro.
- Fazer: "Convide quem joga com você."
- Não fazer: "Cadastre os jogadores antes de iniciar uma partida."

O tom muda por momento:
- **Montar:** rótulos de uma ou duas palavras; nenhuma frase nos assentos completos.
- **Faltou algo:** uma linha curta, no assento, com o que falta.
- **Mesa aberta:** informativo, sem alarme. A mesa espera, não está em perigo.
- **Sem rede ou erro:** o que está a salvo, depois o que fazer.

## Terminology
Valem os termos da mesa ([copy-mesa-assento.md](copy-mesa-assento.md#terminology)). Estes entram com a montagem:

| Termo | O que significa para quem joga | Não usar |
|---|---|---|
| Nova partida | Montar uma mesa e começar a jogar | novo jogo, criar partida |
| Mesa aberta | Partida começada que ninguém encerrou | partida em andamento (no cartão), sessão ativa |
| Voltar à mesa | Abrir de novo a mesa aberta | retomar, continuar partida, "Voltar" sozinho |
| Mesma mesa da última vez | Os jogadores, os decks e a vida da última partida da pessoa no playgroup | repetir partida, clonar, template |
| Lugar | Um dos 2 a 6 lugares da mesa, na contagem ("4 de 6 lugares") | vaga, slot |
| Assento N | O lugar numerado na montagem; na mesa, o assento é identificado pelo comandante | posição, jogador N |
| Vida inicial | A vida com que todos começam | vida máxima, HP inicial |
| Primeiro turno | Quem começa jogando | ordem de jogo, iniciativa (é outra coisa no jogo) |
| Convidar | Mandar o link de entrada do playgroup | cadastrar, adicionar usuário |

## Copy Deck
O leitor de tela lê o anúncio indicado em cada linha; a tela mostra só o texto visível. ⇄ marca texto que depende de dado da partida. ↔ marca texto que cresce em tradução.

### Painel: cartão da mesa aberta
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Título | Mesa aberta | — |
| Linha de apoio | 4 jogadores · há 35 min ⇄ | — |
| Linha de apoio, mais de 1 hora | 4 jogadores · há 1 h 20 min ⇄ | — |
| Comandantes | Atraxa · Krenko · Edgar · The Ur-Dragon ⇄ | — |
| Botão | Voltar à mesa | "Voltar à mesa de 4 jogadores: Atraxa, Krenko, Edgar Markov e The Ur-Dragon" ⇄ |
| Toque fora do botão | — | "Ver detalhe da partida" |
| Mais mesas | Mais 2 mesas abertas ⇄ | "Ver as outras 2 mesas abertas em Partidas" ⇄ |
| Mais uma mesa | Mais 1 mesa aberta | "Ver a outra mesa aberta em Partidas" |
| Aviso: encerrada em outro celular | A mesa de 4 jogadores foi encerrada em outro celular. ⇄ | o mesmo |

### Nova partida: topo
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Título | Nova partida | — |
| Subtítulo | 4 de 6 lugares na mesa ⇄ | — |

### Mesma mesa da última vez
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Título | Mesma mesa da última vez | — |
| Linha por assento | Atraxa · Bruno ⇄ | — |
| Vida | 40 de vida ⇄ | — |
| Botão (o cartão inteiro) | — | "Repetir a última mesa: Atraxa de Bruno, Krenko de Ana, Edgar Markov de Carla e The Ur-Dragon de Guilherme, com 40 de vida" ⇄ |
| Assento de quem saiu | ~~Bruno~~ ⇄ | "Bruno não está mais no playgroup" ⇄ |
| Depois de repor | — | "Mesa repetida. 4 assentos prontos." ⇄ |
| Aviso, se a montagem já tinha começado | Mesa trocada pela da última vez. | o mesmo |
| Ação do aviso | Desfazer | "Desfazer e voltar à montagem anterior" (hoje lido como "Desfazer": resíduo R4) |
| Depois de Desfazer | — | "Montagem anterior de volta." |

### Assento
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Grupo do assento | Assento 2 ⇄ | "Assento 2" (rótulo do grupo) |
| Seletor de jogador, vazio | Escolher jogador | "Jogador do assento 2: escolher" ⇄ |
| Seletor de jogador, escolhido | Ana ⇄ | "Jogador do assento 2: Ana" ⇄ |
| Seletor de deck, vazio | Escolher deck | "Deck do assento 2: escolher" ⇄ |
| Seletor de deck, sem jogador | Escolha o jogador primeiro | "Deck do assento 2: escolha o jogador primeiro" ⇄ |
| Seletor de deck, escolhido | Krenko ⇄ | "Deck do assento 2: Krenko, de Ana" ⇄ (o nome do deck, como aparece no seletor) |
| Deck emprestado | Krenko · de Bruno ⇄ | "Deck do assento 2: Krenko, emprestado de Bruno" ⇄ |
| Remover | ✕ | "Remover Ana do assento 2" ⇄ / sem jogador: "Remover o assento 2" |
| Você no assento 1 | Guilherme ⇄ (o seu nome, como em qualquer assento) | "Jogador do assento 1: Guilherme" ⇄ |
| Adicionar | Adicionar jogador | — |
| Mesa cheia | 6 de 6 lugares na mesa | o mesmo |

### Ajustes da mesa
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Vida inicial, rótulo | Vida inicial | Rótulo do grupo de opções |
| Vida inicial, opções | 20 · 30 · 40 · 50 | "40, selecionado" |
| Primeiro turno, rótulo | Primeiro turno | Rótulo do grupo de opções |
| Primeiro turno, opções | Sortear · Eu escolho (hoje o mini-cartão alterna com um toque: resíduo R11) | — |
| 4Fun | Partida 4Fun | — |
| 4Fun, apoio | Entra no histórico, fica fora do ranking. | — |

### Começar
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Botão | Começar partida | — |
| Começando | Iniciando… | "Iniciando a partida" |
| Desabilitado, um assento só | Começar partida | "Começar partida: a mesa precisa de pelo menos 2 jogadores" |
| Desabilitado, playgroup só com você | Começar partida | "Começar partida: convide alguém para jogar" |
| Sucesso, sorteio | Bruno começa jogando. ⇄ | o mesmo |
| Sucesso, sem sorteio | Boa sorte para os 4 jogadores da mesa. ⇄ | o mesmo |

### Faltou algo
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Falta o deck | Falta escolher o deck | "Assento 3: falta escolher o deck" ⇄ |
| Falta o jogador | Falta escolher o jogador | "Assento 3: falta escolher o jogador" ⇄ |
| Jogador repetido | Ana já está no assento 1 ⇄ | "Assento 3: Ana já está no assento 1" ⇄ |
| Jogador saiu do playgroup | Bruno não está mais no Magicria ⇄ | "Assento 2: Bruno não está mais no Magicria. Escolha outro jogador." ⇄ |
| Deck não existe mais | O deck Krenko não existe mais. Escolha outro. ⇄ | "Assento 2: o deck Krenko não existe mais. Escolha outro." ⇄ |
| Vários faltando | — | "Faltam 2 assentos. Assento 3: falta escolher o deck." ⇄ |
| Um faltando | — | "Falta 1 assento. Assento 3: falta escolher o deck." ⇄ |

### Playgroup só com você
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Título | Só você no Magicria por enquanto ⇄ | — |
| Texto | Convide quem joga com você. Quem entrar pelo link já aparece aqui. | — |
| Botão | Convidar a mesa | "Convidar a mesa para o Magicria" ⇄ |

### Sem rede e erros
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Sem rede ao abrir, título | Sem conexão | — |
| Sem rede ao abrir, texto | Para começar uma partida, a rede precisa estar de volta. | — |
| Sem rede ao abrir, botão | Tentar de novo | — |
| Sem rede ao abrir, link com mesa aberta | Voltar à mesa | "Voltar à mesa aberta" |
| Rede cai ao começar | Sem conexão. Nada foi perdido: toque de novo quando a rede voltar. | o mesmo |
| Erro do servidor | Não foi possível começar a partida. Tente de novo. | o mesmo |
| Mesa aberta não salvou | Não foi possível salvar a mesa aberta. Tente de novo. | o mesmo |
| Servidor recusa ao abrir, título | Não foi possível abrir a montagem | — |
| Servidor recusa ao abrir, texto | O servidor não respondeu. Tente de novo em instantes. | — |
| Sessão expirada | Sua sessão expirou. Entre de novo para começar a partida. (ainda não usado: vale o aviso global da sessão, resíduo R9) | o mesmo |
| Sessão expirada, botão | Entrar | — |

### Textos que saem
| Hoje | Por quê |
|---|---|
| "Nenhum jogador cadastrado ainda." / "Cadastre os jogadores antes de iniciar uma partida." | O cadastro não existe mais; a entrada é por convite. Troca por "Playgroup só com você". |
| "Escolha o jogador e o deck de cada assento antes de começar." (toast) | Troca pelos avisos no próprio assento. |
| "Uma partida aceita no máximo 6 jogadores." (toast) | O botão some com 6 assentos, e a linha "6 de 6 lugares na mesa" explica. |
| "Voltar" âmbar na linha da mesa aberta | Troca por "Voltar à mesa" no cartão do painel. A linha da lista mantém o selo "Em andamento". |
| "Voltar para a mesa" no detalhe da partida | Passa a "Voltar à mesa", o mesmo termo do painel. |

## Content Model
| Campo | Onde aparece | Limite e corte |
|---|---|---|
| Nome curto do comandante | Cartão da mesa aberta, cartão da última mesa | Texto antes da primeira vírgula; até 14 caracteres, depois reticências. Até 6 nomes separados por " · ". O leitor de tela recebe os nomes inteiros. |
| Nome do jogador | Assento, cartão da última mesa, avisos | Nome de exibição; inteiro nos avisos, até 14 caracteres no cartão |
| Nome do playgroup | Playgroup só com você, jogador que saiu | Inteiro; o título quebra em duas linhas se precisar |
| Tempo da mesa aberta | Cartão da mesa aberta | "há N min" até 59; depois, "há N h M min"; a partir de 24 h, "desde ontem" ou "desde 3 dez" |
| Número de jogadores | Cartão, subtítulo, anúncios | "1 jogador" e "N jogadores"; "Mais 1 mesa aberta" e "Mais N mesas abertas" (com o plural certo, #40) |

## Open Questions
- Nenhuma. Guilherme decidiu em 2026-12-07: o assento 1 mostra o nome, não "Você", e a Nova partida não tem faixa de mesa aberta (o cartão do painel basta).
