# Fluxo da mesa centrada no assento

## Problem Statement
A partida começa quando a mesa montada abre, com todos os assentos em vida, e termina quando alguém fecha a mesa: com um vencedor escolhido, que entra no ranking, ou sem vencedor, quando a partida fica no histórico fora do ranking. No meio, cada jogador registra no próprio assento o que acontece com ele: vida, contadores e dano de comandante. Por que isso importa está no [brief](brief-mesa-assento.md).

Direções no assento são sempre do ponto de vista de quem está sentado nele:
- **na direção do jogador:** para perto ou para longe do corpo dele;
- **de lado:** para a esquerda ou para a direita dele.

## User Context & Variations
- **Celular na horizontal.** A mesa é usada sempre com o celular deitado. Os assentos são mais largos que altos: com 4, são duas fileiras de dois, e a de cima gira para quem está do outro lado; com 6, são duas fileiras de três.
- **Número de assentos (2 a 6).** Com 2 a 4 assentos, todos os comandos cabem na placa. Com 5 e 6, a placa tem um quinto ou um sexto da tela, então o nome do jogador sai do modo vida; o nome do comandante fica inteiro, em até duas linhas, e a arte continua no fundo.
- **Quem segura o celular.** Qualquer pessoa à mesa ajusta qualquer assento, encerra ou fecha sem vencedor: o aparelho é compartilhado e o dono pode estar longe dele (decisão de 2026-12-07).
- **Quem não consegue deslizar.** O leitor de tela recebe a troca de modo como ações do assento ("Mostrar veneno", "Dano de Krenko"). Quem enxerga e não desliza ainda não tem caminho; ver Open Questions.
- **Sem rede.** Nada no fluxo espera a rede. Ajustes, modos e o encerramento ficam no celular e são enviados quando a rede volta; a mesa também abre sem rede com o que está guardado no celular. O que aparece enquanto o envio espera é do inventário de estados.
- **Mesa retomada.** Quem volta à mesa (recarregou a página, trocou de celular) encontra todos os assentos em vida, com os contadores e os danos preservados. Um modo aberto não sobrevive à recarga.

## Screen-by-Screen Flow

### 1. Assento em vida
É o estado de repouso de todo assento, e a mesa volta a ele sozinha. A arte do comandante ocupa o fundo do assento e, com o nome dele, identifica o lugar. Por cima dela ficam a vida em numeral grande e o nome do jogador.

Comandos:
- **Toque:** do lado direito de quem está sentado soma 1, e do lado esquerdo subtrai 1, como na mesa de hoje.
- **Segurar:** soma ou subtrai 5 por passo enquanto o dedo fica.
- **Variação:** cada mudança aparece ao lado do numeral como o total acumulado (−7, +3). Tocar nela desfaz o total inteiro de uma vez.

O assento não mostra setas nem nomes de outros comandantes ou contadores. Os modos se abrem só pelo deslize.

Os contadores com valor acima de zero aparecem como selos pequenos abaixo da vida, para a mesa ver de longe sem trocar de modo.

Saídas:
- deslize na direção do jogador → 2;
- deslize de lado → 3;
- vida em 0 → 4;
- toque no centro da mesa → 5.

### 2. Assento em contador
Existe porque o veneno e os outros contadores precisam de um lugar próprio, que no teste a mesa achou por acaso e confundiu com outro contador [pesquisa-r1.md].

O deslize na direção do jogador passa pelos contadores, sempre na mesma ordem: veneno, energia, experiência e os demais do tipo. Um deslize a mais volta para vida. O modo fica inconfundível com a vida em três pontos:
- o numeral troca de tinta;
- o nome e o ícone do contador ficam grandes, escalados com a placa;
- a borda do assento muda.

Toque e segurar funcionam como na vida. A mudança aparece como variação, que também se desfaz com um toque.

Sem toque por 8 segundos, o assento volta para vida sozinho, mostrando a transição.

Veneno em 10 leva o assento a 4.

### 3. Assento em dano de comandante
Existe porque o dano de comandante falhou no teste: não acharam onde ficava, não sabiam de quem era cada comandante e se perderam nos passos [pesquisa-r1.md]. Aqui ele é um modo do próprio assento atingido.

O deslize de lado passa pelos comandantes dos outros assentos, um por vez, na ordem em que estão sentados à mesa. Depois do último, volta para vida. O modo mostra:
- a arte do comandante de origem como fundo do assento, no lugar da arte do próprio comandante;
- o nome desse comandante e de quem o joga;
- o dano total daquele comandante em numeral grande;
- os botões − e + dos lados do número, para corrigir o dano.

O + soma 1 de dano daquele comandante e tira 1 da vida, no mesmo gesto. O − cura 1 de dano e devolve 1 de vida. Segurar aplica 5. A variação mostra quanto dano foi causado (+6) ou curado (−2) e se desfaz com um toque.

Sem toque por 8 segundos, o assento volta para vida.

21 de um mesmo comandante leva o assento a 4.

### 4. Assento fora
Existe porque, no teste, o eliminado não se lia de longe [pesquisa-r1.md].

Vida em 0, veneno em 10 ou 21 de um comandante põem o assento fora. "FORA" vira o elemento maior da placa, a arte do comandante apaga, e a vida e o motivo ficam pequenos embaixo. As zonas de toque deixam de ajustar.

Um botão "Voltar ao jogo", no próprio assento, devolve o jogador com 1 de vida (ou a vida que ele tinha, se maior). Se o que tirou foi veneno ou dano de comandante, o contador volta para logo abaixo do letal (9 de veneno, 20 do comandante). Para desfazer uma eliminação por engano, a variação que eliminou se desfaz com um toque enquanto estiver na tela.

Assento fora não aparece como comandante de origem em 3 nem como vencedor possível em 6.

### 5. Rosca
Abre com um toque no centro da mesa e fica só com o que é da mesa inteira, em 6 fatias:
- Turno;
- Dado;
- Salvar;
- Assentos (abre Lugar e Cor);
- Recomeçar;
- Encerrar.

Recomeçar e Encerrar ficam separadas por duas fatias, como no rascunho aprovado. Dano de comandante e o antigo "Vidas" saem da roda.

Com o pacote Mesa ([mesa-leitura.md](mesa-leitura.md)) a rosca tem 7 fatias: Gestos entra entre Dado e Salvar. A subvista Cor segue a ordem dos lugares na tela, no sentido do relógio.

Saídas:
- Recomeçar pede confirmação e leva todos de volta à vida inicial;
- Encerrar → 6;
- Turno, Dado e Salvar funcionam como antes; Assentos abre uma subvista com Lugar (trocar assentos) e Cor;
- Gestos (pacote Mesa) fecha a rosca e abre o painel "Gestos da mesa" no centro; Entendi, toque fora ou Escape fecham sem mudar nada.

O toque duplo no centro da mesa continua passando o turno.

### 6. Escolher o vencedor
Existe porque, no teste, quem encerrou confirmou o vencedor que já vinha marcado [pesquisa-r1.md]. Aqui ninguém vem marcado, e a escolha é tocar no assento.

A mesa escurece. Cada assento ainda no jogo mostra "Venceu?" na borda do seu jogador, virado para ele. Assento fora não mostra nada. O centro mostra um painel estreito, "Quem venceu?", com duas saídas:
- "Fechar sem vencedor" → 8;
- "Voltar à partida", que desfaz o modo sem mudar nada.

Tocar num assento → 7.

### 7. Confirmar a vitória
Existe para que um toque acidental na mesa escura não grave um vencedor. O assento tocado acende e, dentro dele, virado para quem está sentado ali, aparecem "Vitória de [nome curto do comandante]", o nome do jogador, "Confirmar vitória" e "Outro assento". O painel do centro some enquanto o assento confirma.

Saídas:
- **Confirmar:** grava a partida com o vencedor, que entra no ranking. A coroação acontece no próprio assento e a mesa segue para o painel. Sem rede (ou sem resposta em 10 s), a coroação acontece, a mesa trava e o encerramento espera a rede no celular.
- **Outro assento,** ou um toque em outro assento: troca a escolha sem confirmar.

### 8. Fechar sem vencedor
Existe porque, no teste, a mesa travou ao precisar sair sem vencedor [pesquisa-r1.md]. Uma confirmação no centro diz que a partida fica no histórico, fora do ranking, e oferece:
- "Fechar sem vencedor", que grava a partida assim e leva ao painel;
- "Voltar", que retorna a 6.

## Interaction Specifications

| Momento | O que muda | Tempo |
|---|---|---|
| Toque no lado direito ou esquerdo do assento | ±1 no modo ativo; a variação aparece ou soma | Ao soltar, se o dedo não se moveu mais de 10 px; mais que isso cancela o toque, e a partir de 36 px no eixo dominante vira deslize |
| Segurar | Primeiro passo de ±5 aos 450 ms, depois um passo a cada 600 ms; uma vibração curta por passo, onde houver | Enquanto o dedo fica |
| Variação acumulada | Fica visível e soma enquanto chegam toques; tocar nela desfaz o total | Some 6 s depois da última mudança |
| Deslize na direção do jogador | Próximo ou anterior contador; vida está no ciclo | Mesmo limiar de deslize de hoje |
| Deslize de lado | Próximo ou anterior comandante de origem; vida está no ciclo | Mesmo limiar; precisa ser mais de lado do que na direção do jogador |
| Modo de contador ou de comandante parado | Volta para vida, com transição visível | 8 s sem toque |
| Chegar a fora | Pulso no assento, depois "FORA" ocupa a placa | Como a eliminação de hoje |
| Escolher o vencedor | A mesa escurece; os assentos no jogo mostram "Venceu?" | 200 ms |
| Confirmar a vitória | Coroa no assento escolhido, depois o painel | Como a coroação de hoje |
| Dedo numa fatia ou no centro da rosca (pacote Mesa) | Afunda levemente e clareia | Enquanto o dedo fica |
| Rosca ou painel do centro aberto pelo teclado (pacote Mesa) | Foco na primeira fatia ou no primeiro botão; o Tab não sai dali; fechar devolve o foco ao centro da mesa. Em Quem venceu?, o Tab circula pela mesa inteira | Na hora |

Com movimento reduzido, as transições viram troca direta de estado, sem pulso nem deslocamento, e a vibração continua.

## Multi-Channel Map
- **Celular da mesa → servidor:** cada ajuste fica no celular e entra no salvamento da mesa (automático a cada 10 minutos, por Salvar na rosca, ou na hora em que a rede ou a sessão voltam com algo pendente). O encerramento com ou sem vencedor é enviado na hora, ou assim que a rede voltar (também ao abrir o app e depois do login).
- **Servidor → celulares dos jogadores:** a partida encerrada aparece no histórico e, se teve vencedor, no ranking do playgroup. A partida fechada sem vencedor aparece no histórico marcada como fora do ranking.

## Open Questions
- Sem setas nem nomes no assento, como quem joga descobre os deslizes na primeira partida, e como quem não consegue deslizar troca de modo?
- Um deck com dois comandantes (parceiros) aparece como dois comandantes de origem no deslize de lado, ou como um só?
- ~~"Voltar ao jogo" devolve 1 de vida, ou a vida de antes do último ajuste?~~ Decidido na Fase 4: 1 de vida, contadores abaixo do letal (`voltar-ao-jogo-abaixo-do-letal` no plano).
