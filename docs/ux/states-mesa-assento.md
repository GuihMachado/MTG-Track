## State Inventory
Estados que o [fluxo da mesa](journey-mesa-assento.md) não desenha. A mesa guarda tudo no celular a cada ajuste. O servidor recebe a mesa a cada 10 minutos ou pelo Salvar, e o encerramento na hora.

### Em toda a mesa
| Estado | Onde | O que a pessoa vê e pode fazer | Recuperação e tempos | Severidade |
|---|---|---|---|---|
| Sem rede | Qualquer momento da partida | A mesa funciona inteira: ajustes, modos, turno e dado. O centro da mesa leva um ponto discreto de "não salvo" quando o salvamento falhou. Nenhum aviso cobre os assentos. | O próximo salvamento automático tenta de novo. Ao voltar a rede, a mesa envia o que está no celular sem perguntar e o ponto some. | Major |
| Painel Gestos aberto (pacote Mesa) | Centro da mesa, pela fatia Gestos | Painel "Gestos da mesa" com os seis gestos e Entendi; a mesa fica atrás do véu | Entendi, toque fora ou Escape fecham sem mudar nada; o painel nunca abre sozinho | Minor |
| Salvar sem rede | Fatia Salvar | Aviso curto: "Sem conexão. A mesa está guardada neste celular e vai para o servidor quando a rede voltar." | Envio automático assim que a rede volta; o aviso não se repete a cada falha automática. | Minor |
| Sessão expirada | Salvar ou encerrar depois de dias com a mesa aberta | A mesa continua na tela com tudo como estava. Aviso com botão Entrar: "Sua sessão expirou. A mesa está guardada neste celular. Entre de novo para salvar a partida." | Ao entrar com o PIN, a pessoa volta à mesa com os mesmos números e o envio pendente sai. | Critical |
| Movimento reduzido | Toda transição de modo, eliminação e coroação | A troca de estado é direta, sem pulso nem deslocamento. | A vibração continua. | Minor |

### Abrir a mesa
| Estado | Onde | O que a pessoa vê e pode fazer | Recuperação e tempos | Severidade |
|---|---|---|---|---|
| Abrir sem rede | Recarregar a página ou reabrir o app no meio da partida | A mesa abre com o que está guardado no celular, com o ponto de "não salvo" no centro da mesa. Hoje o app apaga a mesa do celular e manda para Nova partida. | Quando a rede volta, a mesa compara com o servidor como já faz ao abrir. | Critical |
| Abrir sem rede e sem nada no celular | Mesa aberta em outro celular, sem rede neste | Tela da mesa vazia com "Sem conexão" / "Esta partida está aberta, mas a mesa não está neste celular.", botões "Tentar de novo" e "Ir ao painel". A partida continua aberta. | "Tentar de novo" refaz a busca; com a rede de volta, a mesa abre sozinha. | Major |
| Encerrada em outro celular | Abrir ou voltar a uma mesa que outra pessoa já encerrou | Aviso antes de sair: "Partida encerrada em outro celular", com "Vitória de Bruno." ou "Fechada sem vencedor.". A mesa deste celular é apagada. | Um botão leva ao painel. | Major |
| Volta com envio pendente | Celular que reabre a mesa com a rede (ou depois do login) | Nada interrompe a mesa. Se o servidor tem uma versão mais nova que a última que este celular conhece, aparece a pergunta que já existe entre a mesa deste celular e a salva; senão, a mesa deste celular vai para o servidor na hora. Se a rede volta com a mesa aberta, sem recarregar, o envio sai direto, sem comparar (resíduo H.2). | A escolha da pessoa vale; sem resposta, nada é sobrescrito. | Major |

### Assento
| Estado | Onde | O que a pessoa vê e pode fazer | Recuperação e tempos | Severidade |
|---|---|---|---|---|
| Sem comandante de origem | Deslize de lado com todos os outros assentos fora, ou mesa de 2 com o outro fora | O deslize de lado não abre modo; o assento dá um pequeno tranco na direção do deslize e fica em vida. | Nenhuma. | Minor |
| Contador no limite | Toque de subtração com contador em 0 | O número não desce. O assento dá o mesmo tranco curto; sem vibração. | Nenhuma. | Cosmetic |
| Vida negativa | Segurar subtração além de 0 | A vida para em 0 e o assento vai para fora; segurar não continua descendo. | "Voltar ao jogo" ou toque na variação. | Minor |
| Variação desfeita | Toque na variação | O número volta ao valor de antes do total, e no lugar da variação aparece "desfeito" por 2 s. Os danos de comandante voltam junto com a vida. | Um novo toque soma de novo a partir dali. | Major |

### Encerrar
| Estado | Onde | O que a pessoa vê e pode fazer | Recuperação e tempos | Severidade |
|---|---|---|---|---|
| Enviando | Confirmar a vitória ou Fechar sem vencedor | O botão vira "Encerrando…" e não aceita segundo toque. A mesa continua escura. | Resposta em até 10 s segue para a coroação. Depois de 10 s, entra o estado abaixo. | Major |
| Encerrar sem rede | Confirmar com a rede caída ou lenta demais | A coroação acontece na mesa. Aviso: "Vitória de Bruno guardada neste celular. Ela vai para o histórico quando a rede voltar." A mesa fica bloqueada para ajustes. | O envio repete sozinho ao voltar a rede; no painel, a partida aparece como "enviando". Fechar o app não perde o encerramento. | Critical |
| Encerramento recusado | O servidor responde que outra pessoa já encerrou | "Outro celular já encerrou esta partida", com o resultado de lá. Nada deste celular é enviado. | Botão para o painel. | Major |
| Assentos todos fora menos um | Último assento de pé | **Não construído na Fase 4 (resíduo H.2).** Previsto: o centro da mesa pulsa uma vez com "Encerrar?". Nada é marcado. | A mesa pode seguir jogando, por exemplo se alguém voltar ao jogo. | Minor |
| Todos fora | Eliminação simultânea do último par | **Divergência da Fase 4 (resíduo H.2):** assento fora não mostra "Venceu?", então com todos fora só resta "Fechar sem vencedor" ou "Voltar ao jogo" num assento antes de encerrar. Previsto: aceitar tocar em assentos fora. | Nenhuma. | Minor |

## Edge Case Catalog
| Cenário | Hoje | Mudança | Severidade |
|---|---|---|---|
| Dois celulares encerram ao mesmo tempo | O segundo recebia "Esta partida já foi encerrada." como erro genérico | Construído: o segundo cai em "Encerramento recusado", com o resultado de quem encerrou primeiro (400 com `winnerId` e `closedAt`). | Major |
| Fechar sem vencedor no servidor | O servidor só fechava com vencedor, e "encerrada" era medido por ter vencedor | Construído: coluna `closed_at` na partida; fechada sem vencedor = `closed_at` sem `winner_id`, no histórico e fora do ranking. O SQL de produção é o passo H.4. | Critical |
| Tela bloqueia no meio da partida | A mesa sobrevive, porque está no celular | Manter. Ao desbloquear, modos abertos já voltaram para vida pelos 8 s. | Cosmetic |
| Deslize que começa numa borda do sistema | O deslize de lado na borda da tela pode virar o voltar do navegador | Construído em parte: o deslize só nasce dentro do assento (a mesa tem 10 px de margem) e a mesa recusa o voltar enquanto a partida está aberta; não há faixa extra de exclusão na borda. | Major |
| Deslize na diagonal | O eixo maior vence | Manter: o eixo com mais deslocamento decide; empate não troca o modo. | Minor |
| Nome de comandante longo no modo de comandante | Cortado por reticências | Duas linhas no máximo, depois reticências; o nome do jogador continua visível. | Minor |
| Seis assentos no modo de comandante | Pouco espaço para arte, nome, jogador e dano | Construído: em 5 e 6 assentos os textos encolhem (12 px), o nome do jogador sai do modo vida e o comandante fica inteiro em até duas linhas; no modo de comandante ficam o comandante de origem, "de quem" e o dano. A arte continua no fundo inteiro, não vira faixa. | Major |

## Open Questions
- Com o encerramento pendente, o painel mostra a partida "enviando" só neste celular. Basta, ou outro celular da mesa deve ver algo? (Fase 4: só neste celular.)
- ~~Fechar sem vencedor reaproveita o 4Fun no banco, ou ganha uma marca própria?~~ Decidido: marca própria (`closed_at` sem vencedor; "Sem vencedor · fora do ranking").
