## State Inventory
Estados que o [fluxo de montar a mesa](journey-montar-mesa.md) não desenha. Começar uma partida exige rede: a partida nasce no servidor. Voltar a uma mesa aberta neste celular, não.

### Painel
| Estado | Onde | O que a pessoa vê e pode fazer | Recuperação e tempos | Severidade |
|---|---|---|---|---|
| Carregando com mesa neste celular | Abrir o painel com uma mesa aberta guardada neste celular | O cartão "Mesa aberta" aparece na hora, montado com o que o celular guarda: jogadores, comandantes e início. Ele não espera a lista do servidor nem empurra o painel depois. | Quando a lista chega, o cartão confere a partida. Se ela já foi encerrada, aplica o estado "encerrada em outro celular" abaixo. | Major |
| Carregando sem mesa neste celular | Mesa aberta só em outro celular | O cartão chega junto com a lista de partidas, no mesmo carregamento do painel. Até lá, o lugar dele não é reservado. | — | Minor |
| Sem rede | Painel aberto sem conexão | O cartão da mesa deste celular aparece, e Voltar à mesa funciona: a mesa abre com o que está guardado. Mesas abertas em outros celulares não aparecem. | Ao voltar a rede, o painel recarrega a lista e o cartão confere a partida. | Major |
| Mesa já encerrada em outro celular | O cartão vinha do celular, mas o servidor diz que a partida fechou | O cartão some e um aviso curto diz o resultado: "A mesa de 4 jogadores foi encerrada em outro celular." A mesa deste celular é apagada, como na abertura da mesa. | Nenhuma ação necessária. | Major |
| Encerramento na fila | A mesa foi encerrada sem rede e o envio espera | O cartão "Mesa aberta" não aparece para essa partida. Continua a linha "Vitória de X · Enviando" que já existe. | Quando o envio sai, a linha vira a partida normal da lista. | Minor |
| Mais de uma mesa aberta | Partidas abertas que ninguém encerrou | O cartão mostra a mais recente e a linha "Mais 2 mesas abertas", que leva a Partidas. Lá cada uma tem Voltar e Encerrar. | — | Minor |
| Mesa aberta fora do playgroup ativo | Partida aberta em outro playgroup da pessoa | O cartão não mostra partidas de outro playgroup. Hoje a troca de playgroup já fica travada com mesa aberta neste celular. | Ver Edge Cases. | Minor |

### Nova partida
| Estado | Onde | O que a pessoa vê e pode fazer | Recuperação e tempos | Severidade |
|---|---|---|---|---|
| Carregando | Abrir a Nova partida | Três placas em esqueleto até a lista de jogadores, os decks e a última mesa chegarem juntos. O cartão "Mesma mesa da última vez" entra no mesmo quadro que os assentos, sem empurrar a tela depois. | Se a última mesa não chegar e os jogadores sim, a tela abre sem o cartão. | Minor |
| Sem rede ao abrir | Abrir a Nova partida sem conexão | No lugar dos assentos: "Sem conexão" / "Para começar uma partida, a rede precisa estar de volta." com o botão Tentar de novo. Se houver mesa aberta neste celular, o link Voltar à mesa aparece junto. | Tentar de novo refaz a busca; com a rede de volta, a tela abre sozinha. | Major |
| Servidor recusa ao abrir | A carga falha com resposta do servidor (não é falta de rede) | A mesma placa, com "Não foi possível abrir a montagem" / "O servidor não respondeu. Tente de novo em instantes." e Tentar de novo. | Tentar de novo refaz a carga. | Minor |
| Rede cai ao começar | Toque em Começar partida sem conexão | A tela fica como está, com tudo escolhido. Uma linha acima do botão: "Sem conexão. Nada foi perdido: toque de novo quando a rede voltar." | O próximo toque tenta de novo. | Major |
| Começando | Toque em Começar partida | O botão mostra "Iniciando…" e um segundo toque não faz nada, para não criar duas partidas. | — | Major |
| Erro do servidor ao começar | A API recusa ou falha | A mesma linha acima do botão: "Não foi possível começar a partida. Tente de novo." A tela não perde nada. | Novo toque. | Major |
| Começar com mesa aberta neste celular | Nova partida enquanto este celular guarda outra mesa aberta | Antes de criar a nova, o app envia ao servidor a mesa aberta, que pode ter até 10 minutos sem salvar. Só depois a mesa nova toma o lugar dela no celular. A pessoa vê só o "Iniciando…" de sempre. Hoje a mesa nova sobrescreve a do celular sem salvar a anterior. | Se o envio da mesa aberta falhar, a partida nova não é criada, e a linha acima do botão explica: "Não foi possível salvar a mesa aberta. Tente de novo." | Critical |
| Sessão expirada | Começar partida com a sessão vencida | Vale o aviso global da sessão expirada, que leva ao login. A volta à Nova partida depois do PIN ainda não existe (resíduo R9 do plano montar-mesa). | A montagem não é guardada: refazê-la custa poucos toques com a última mesa. | Minor |
| Movimento reduzido | Rolar até o assento incompleto, cartão da última mesa | A rolagem é direta, sem animação. | — | Minor |

### Última mesa
| Estado | Onde | O que a pessoa vê e pode fazer | Recuperação e tempos | Severidade |
|---|---|---|---|---|
| Primeira partida no playgroup | Nunca jogou neste playgroup | O cartão não aparece. A tela abre com você no assento 1 e um assento vazio. | — | Minor |
| Jogador saiu do playgroup | A última mesa tinha alguém que não é mais membro | O cartão mostra esse assento apagado, com o nome dele riscado. Ao repor, o assento vem vazio e marcado: "Bruno não está mais no Magicria". | Escolher outro jogador ou remover o assento. | Major |
| Deck não existe mais | Deck apagado, ou emprestado de alguém que saiu | Ao repor, o assento vem com o jogador e marcado: "O deck Krenko não existe mais. Escolha outro." | O seletor de deck abre na lista do jogador. | Major |
| Montagem já começada | Toque em "Mesma mesa da última vez" depois de mexer nos assentos | Os assentos são trocados pelos da última mesa. Um aviso curto oferece Desfazer por 6 s. | Desfazer volta exatamente como estava, com o cartão de volta; o leitor de tela ouve "Montagem anterior de volta." | Minor |
| Você sem deck | Primeira vez, sem nenhum deck seu | Você vem no assento 1 com o seletor de deck mostrando "Você ainda não tem deck." e Novo deck, como hoje. | Criar o deck pela folha que já existe. | Minor |

### Assentos e playgroup
| Estado | Onde | O que a pessoa vê e pode fazer | Recuperação e tempos | Severidade |
|---|---|---|---|---|
| Assento incompleto | Começar partida com jogador ou deck faltando | A tela rola até o primeiro assento incompleto e põe o foco nele. A borda é marcada e uma linha diz o que falta. O leitor de tela anuncia "Assento 3: falta escolher o deck". | A marca some assim que o assento fica completo. | Major |
| Vários incompletos | Mais de um assento faltando | Todos ganham a marca de uma vez. Rolagem e foco vão para o primeiro. | Cada um se desmarca sozinho ao ficar completo. | Minor |
| Jogador repetido | O mesmo jogador em dois assentos | Na hora, os dois assentos são marcados; a linha "Ana já está no assento 1" vai no de número maior. | Trocar o jogador de um deles. | Major |
| Mesa cheia | Seis assentos | "Adicionar jogador" some, e a linha "6 de 6 lugares na mesa" diz o porquê. Hoje um toast avisa depois do toque. | Remover um assento traz o botão de volta. | Cosmetic |
| Playgroup só com você | Lista de jogadores só com o dono | O assento 2 vira o convite "Só você no Magicria por enquanto", com Convidar a mesa; Adicionar jogador não aparece. Começar partida fica desabilitado e apagado, com o motivo no nome acessível. | Quem entra pelo link aparece na lista ao voltar à tela. | Major |
| Playgroup só com você, sem rede | Mesmo caso, sem conexão | Vale o estado "Sem rede ao abrir", que vem antes. | — | Minor |

## Edge Cases
- **Mesa aberta em outro playgroup.** A troca de playgroup fica travada enquanto este celular guarda uma mesa aberta ("Encerre a partida para trocar de playgroup"). Com a decisão de não impedir partida nova, quem quer jogar em outro grupo ainda precisa encerrar a mesa aberta antes. Fica assim por ora: mudar isso mexe nas regras dos playgroups.
- **Mesmo jogador em duas mesas abertas.** Nada impede: a pessoa pode estar numa mesa esquecida e começar outra. O cartão do painel mantém a esquecida à vista.
- **Duas pessoas repetem a mesma mesa em dois celulares.** São duas partidas. O cartão "Mesa aberta" do painel aparece para os dois.
- **Última mesa com 4Fun.** A partida 4Fun conta como a última mesa. O cartão repõe jogadores, decks e vida, mas não o 4Fun, que continua desligado por padrão.
- **Primeiro turno.** O cartão não repõe "Eu escolho". O sorteio continua sendo o padrão.
- **Nomes longos no cartão.** Os comandantes entram em linha e cortam com reticências. O cartão mostra até 6, e o nome acessível do cartão lista todos inteiros.
