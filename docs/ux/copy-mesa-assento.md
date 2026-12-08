## Voice and Tone Framework
A mesa fala como um jogador do playgroup que cuida do placar: curto, no vocabulário da comunidade, sem cerimônia. Durante a partida, o texto disputa espaço com a vida e com a arte do comandante, e o texto perde.

**Curto, não telegráfico.** Uma palavra quando ela basta; uma frase inteira quando há consequência.
- Fazer: "Veneno" como título do modo aberto.
- Não fazer: "Modo de contador: veneno".

**Do jogo, não do sistema.** Termos da comunidade e do oráculo; nada de "registro", "sessão" ou "sincronizar" na mesa.
- Fazer: "A mesa está guardada neste celular."
- Não fazer: "Dados persistidos localmente."

**Firme quando conta.** O encerramento e o recomeço dizem o que muda no histórico e no ranking, sem alarme.
- Fazer: "A partida é descartada: não fica no histórico nem conta para o ranking."
- Não fazer: "Atenção! Esta ação é irreversível!"

O tom muda por momento:
- **Jogada:** só números e nomes; nenhuma frase.
- **Encerrar:** frases completas, com o nome do comandante e de quem o joga.
- **Sem rede ou sessão expirada:** começa pelo que está a salvo, depois o que falta.
- **Vitória:** uma linha, com o nome de quem venceu.

## Terminology
| Termo | O que significa para quem joga | Não usar |
|---|---|---|
| Mesa | A tela da partida, com todos os assentos | tabuleiro, board, partida (para a tela) |
| Assento | O lugar de um jogador na mesa, identificado pelo comandante | card, painel, slot, jogador (para o lugar) |
| Centro da mesa | O botão redondo no meio da mesa que abre o menu | moeda (é uma opção do Dado), botão central, FAB |
| Menu da mesa | A roda de opções que abre no centro | rosca (termo interno), radial |
| Vida | O total de vida do jogador | pontos, PV, HP |
| Contador | Veneno, energia, experiência e os demais marcadores do assento | marcador, token (é outra coisa no jogo) |
| Dano de comandante | Dano que um comandante causou a um jogador, somado por comandante | dano do general, commander damage |
| Variação | O total que acabou de mudar, ao lado do número | delta, diferença |
| Fora | O jogador perdeu e saiu da disputa | eliminado, morto, KO |
| Encerrar | Terminar a partida, com ou sem vencedor | finalizar, concluir |
| Fechar sem vencedor | Terminar a partida sem escolher vencedor; ela é descartada (fora do histórico e do ranking) | cancelar, anular |
| Recomeçar | Descartar a partida atual e começar outra com os mesmos jogadores e decks | resetar, zerar a mesa |

## Copy Deck
O leitor de tela lê o anúncio indicado em cada linha; a tela mostra só o texto visível. ⇄ marca texto que depende de dado da partida. ↔ marca texto que cresce em tradução.

### Assento em vida
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Vida | 34 ⇄ | "Atraxa, de Bruno: 34 de vida" ⇄ |
| Metade de cima / de baixo | — | "Somar 1 de vida" / "Tirar 1 de vida"; ao segurar: "Somando 5 a cada passo" |
| Variação | −7 ⇄ | botão "Desfazer menos 7 de Bruno" ⇄ |
| Variação desfeita | desfeito | "Desfeito. Bruno: 41 de vida" ⇄ |
| Troca de modo | — | ações do assento: "Mostrar veneno de Bruno", "Dano de Krenko em Bruno" ⇄ |
| Selo de contador | ☠ 3 ⇄ | "3 de veneno" ⇄ |

### Assento em contador
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Título do modo | Veneno ⇄ ↔ | "Veneno de Bruno: 3. Volta para vida em 8 segundos sem toque" ⇄ |
| Volta para vida | — | "Bruno: 34 de vida" ⇄ |

### Assento em dano de comandante
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Fundo | arte do comandante de origem | — |
| Comandante de origem | Krenko, Tin Street Kingpin ⇄ | lido junto do dano |
| De quem é | de Ana ⇄ | lido junto do dano |
| Dano total | 6 ⇄ | "Dano de Krenko, de Ana, em Bruno: 6 de 21. Bruno tem 34 de vida" ⇄ |
| Botão − | ícone | "Curar 1 de dano de Krenko em Bruno" ⇄ |
| Botão + | ícone | "Somar 1 de dano de Krenko em Bruno" ⇄ |
| Variação | +6 ou −2 ⇄ | botão "Desfazer mais 6 de dano de Krenko" ⇄ |
| Sem comandante de origem | — | "Nenhum comandante na disputa" |

### Assento fora
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Rótulo | FORA | "Bruno está fora" ⇄ |
| Motivo | Vida 0 (ou Vida −3) / 10 de veneno / 21 de Krenko ⇄ | lido junto do rótulo |
| Botão | Voltar ao jogo ↔ | "Voltar Bruno ao jogo com 1 de vida" ⇄ |

### Menu da mesa
| Elemento | Texto visível | Leitor de tela |
|---|---|---|
| Centro da mesa | — | botão "Menu da mesa. Toque duplo passa o turno". Construído: "Turno 7. Toque para os comandos da mesa, toque duplo para passar o turno" ⇄ (a moeda mostra o turno; resíduo H.2) |
| Turno | Turno 7 ⇄ | "Corrigir o turno, agora no 7" ⇄ |
| Dado | Dado | "Dado e quem começa" |
| Gestos (pacote Mesa) | Gestos; abaixo, "como usar" | "Gestos da mesa: como usar" |
| Salvar | Salvar; abaixo, "salva às 21:40" ou "não salvo" ⇄. Com o pacote Mesa, antes do primeiro salvamento: "a cada 10 min" | "Salvar a mesa. Última vez às 21:40" ⇄ |
| Assentos | Assentos; abaixo, "lugar e cor" | "Trocar lugar e cor dos assentos" |
| Recomeçar | Recomeçar | "Recomeçar a partida" |
| Encerrar | Encerrar | "Encerrar a partida" |
| Opção do Turno que volta ao primeiro | Turno 1 | "Voltar ao turno 1" |

### Recomeçar
| Elemento | Texto |
|---|---|
| Título | Recomeçar a partida? |
| Corpo | A partida atual é descartada e uma nova começa com os mesmos jogadores e decks, todos com 40 de vida ⇄. |
| Botão principal | Recomeçar |
| Saída | Continuar a partida |

### Gestos da mesa (pacote Mesa)
Aberto só pela fatia Gestos. Fecha por Entendi, toque fora ou Escape. Cada linha tem um pictograma ao lado, escondido do leitor de tela.

| Elemento | Texto |
|---|---|
| Título | Gestos da mesa |
| Toque | Toque na direita do seu assento soma 1; na esquerda, tira 1. |
| Segurar | Segure para somar ou tirar 5 de cada vez. |
| Deslize para você | Deslize na sua direção para ver veneno e outros contadores. |
| Deslize de lado | Deslize de lado para o dano de comandante de cada oponente. |
| Desfazer | Toque na variação para desfazer. |
| Turno | Toque duplo no centro da mesa passa o turno. |
| Botão | Entendi |

### Escolher o vencedor
| Elemento | Texto |
|---|---|
| Cada assento no jogo | Venceu? |
| Centro, título | Quem venceu? |
| Centro, instrução | Toque no assento de quem venceu. |
| Saída sem vencedor | Fechar sem vencedor |
| Saída para a partida | Voltar à partida |
| Leitor de tela, ao abrir | "Escolha o vencedor. Toque no assento de quem venceu, ou feche sem vencedor" |

### Confirmar a vitória
| Elemento | Texto |
|---|---|
| Título, no assento | Vitória de Atraxa ⇄ |
| Linha de baixo | Bruno ⇄ |
| Botão principal | Confirmar vitória |
| Saída | Outro assento |
| Enviando | Encerrando… |
| Sucesso, no painel | Vitória de Bruno registrada. ⇄ |

### Fechar sem vencedor
| Elemento | Texto |
|---|---|
| Título | Fechar sem vencedor? |
| Corpo | A partida é descartada: não fica no histórico nem conta para o ranking. |
| Botão principal | Fechar sem vencedor |
| Saída | Voltar |
| Sucesso, no painel | Partida descartada. Ela não entra no histórico nem no ranking. |
| Marca no histórico | Não há: a partida descartada não aparece no histórico. A marca "Sem vencedor · fora do ranking" fica só no detalhe aberto pelo endereço. |

### Estados da mesa
Cada linha serve ao estado de mesmo nome em [states-mesa-assento.md](states-mesa-assento.md).

| Estado | Texto |
|---|---|
| Sem rede | ponto no centro da mesa; leitor de tela: "Mesa não salva. Sem conexão" |
| Salvar sem rede | Sem conexão. A mesa está guardada neste celular e vai para o servidor quando a rede voltar. ↔ |
| Sessão expirada | Sua sessão expirou. A mesa está guardada neste celular. Entre de novo para salvar a partida. Botão: Entrar |
| Abrir sem rede e sem nada no celular | Título: Sem conexão. Corpo: Esta partida está aberta, mas a mesa não está neste celular. Botões: Tentar de novo · Ir ao painel |
| Encerrada em outro celular | Título: Partida encerrada em outro celular. Corpo: Vitória de Bruno. ⇄ (ou: Fechada sem vencedor.) Botão: Ir ao painel |
| Encerrar sem rede | Vitória de Bruno guardada neste celular. Ela vai para o histórico quando a rede voltar. ⇄ ↔ (sem vencedor: Partida fechada sem vencedor neste celular. Ela é descartada quando a rede voltar.) |
| Encerramento pendente, no painel | Enviando |
| Encerramento recusado | Título: Outro celular já encerrou esta partida. Corpo: Vitória de Ana. ⇄ Nada deste celular foi enviado. Botão: Ir ao painel |
| Último assento de pé | Encerrar? (junto do centro da mesa) — não construído na Fase 4 (resíduo H.2) |

## Content Model
| Campo | Onde aparece | Limite e corte |
|---|---|---|
| Nome do comandante | Assento em vida e no modo de comandante | Duas linhas; depois, reticências. Nome impresso da Scryfall. |
| Nome curto do comandante | Motivo de fora, "Vitória de" | Texto antes da primeira vírgula ("Atraxa, Praetors' Voice" → "Atraxa"); até 12 caracteres, depois reticências |
| Nome do jogador | Assento, "de Ana", confirmação, avisos | Nome de exibição; até 14 caracteres no assento, inteiro nos avisos |
| Nome do contador | Borda do assento, título do modo | Até 12 caracteres; os nomes do app cabem sem corte |
| Variação | Ao lado do número | Sinal e número. No modo de comandante o previsto era "+N Nome curto · −N vida"; o construído mostra só "+N" (vermelho, dano) ou "−N" (verde, cura), como no rascunho (resíduo H.2) |

## Open Questions
- O assento fora continua dizendo "FORA", como hoje, ou passa a "ELIMINADO", que é mais longo e mais claro de longe?
