# Teste de usabilidade, rodada 1

## Objetivo
O estudo responde a sete perguntas, cada uma ligada a itens do [backlog](backlog.md):

1. A mesa grava resultado errado? Quem montou a mesa errado ou parou no meio consegue sair sem declarar um vencedor? Quem encerra confere o vencedor ou aceita o que vem marcado? [backlog 1, 2]
2. Quem precisa registrar veneno ou outro contador encontra como fazer, e distingue o modo de contador do de vida? [backlog 3, 4]
3. Os jogadores leem o assento a partir do próprio lugar à mesa: o próprio nome, o de quem está do outro lado, quem está fora e de quem é a vez? [backlog 6, 8, 10]
4. Um dano de 5 a 7 pontos é registrado sem erro e sem irritar a mesa? [backlog 5]
5. Registrar dano de comandante e trocar assentos pela rosca dá certo na primeira tentativa? [backlog 7, 20, 32]
6. Montar uma mesa de 4 custa quanto tempo, e onde a pessoa hesita? [backlog 16, 19]
7. Alguém que nunca viu o app, sem convite, cria conta, cria o PIN, cria o playgroup e chega a uma mesa montada sozinho? [backlog 18; context-mtg-track.md, Users]

## Método
Teste moderado e presencial, em duas partes, com o protocolo pensando em voz alta:

- **Parte A, observação de uma partida real.** Quatro jogadores da Magicria jogam uma partida inteira com o celular do moderador deitado no meio da mesa. O moderador não joga, só anota e, entre momentos de jogo, pede as tarefas de mesa de A3 a A6. Responde às perguntas 1 a 5 no ambiente em que o app é usado: luz da sala, cartas na mão, quatro ângulos de leitura.
- **Parte B, sessões individuais de 20 minutos.** Cinco pessoas, uma por vez, no próprio celular. Responde às perguntas 6 e 7, que são de uma pessoa só e precisam de tempo medido sem a pressa da mesa.

Cinco pessoas por rodada acham a maior parte dos problemas de uma tela. Os achados dizem o que acontece e com quem; não dizem quantas mesas passam pelo mesmo problema.

## Participantes

| Código | Perfil | Partes |
|---|---|---|
| P1 a P4 | Jogadores da Magicria que já usam o app, sem contar o Guilherme | A e B (só a tarefa B1) |
| P5 | Jogador de Commander de outro grupo que nunca abriu o app | B (B1 e B2) |
| P6 (reserva) | Segundo jogador de fora, caso a sessão de P5 falhe ou vire exceção | B |

Critérios:
- jogou Commander presencialmente nos últimos 3 meses;
- P5 e P6 nunca abriram o MTG Track e não foram convidados por ninguém da Magicria;
- pelo menos um participante de 35 anos ou mais, ou que use óculos para perto, porque a leitura a distância é uma das perguntas.

Perguntas de triagem, feitas em conversa:
1. Quando foi a última vez que você jogou Commander com o celular na mesa contando vida? O que usou?
2. Você já abriu o MTG Track? (para P5 e P6, a resposta precisa ser não)
3. Qual celular você usa no dia a dia? (mistura de Android e iPhone; ao menos um aparelho com 3 anos ou mais)

## Calendário
1. **Recrutar:** na noite de jogo da semana de 14/12/2026, fechar P1 a P4 e pedir indicação de P5 e P6 a outro grupo.
2. **Piloto:** uma sessão B com alguém de fora do estudo, para cronometrar e corrigir a redação das tarefas antes da primeira sessão real.
3. **Campo:** parte A na noite de jogo da semana de 21/12/2026; as sessões B na mesma noite ou na semana seguinte.
4. **Síntese:** em até uma semana depois da última sessão, em `docs/ux/pesquisa-r1.md`.
5. **Retorno:** os achados voltam para o backlog e para os briefs da Fase 2.

## Protocolo

### Preparação
- Um playgroup só para o teste, "Teste de usabilidade", com P1 a P5 como membros e decks reais de cada um. As partidas do teste ficam nesse playgroup e não entram no ranking da Magicria. O playgroup é apagado depois da síntese.
- Se a chave `PLAYGROUPS_ENFORCED` estiver desligada em produção, o ranking é um só; nesse caso, as partidas do teste vão como 4Fun e A7 é observada sem gravar resultado.
- O app em produção (https://mtg-track.vercel.app), instalado no celular do moderador, com bateria acima de 80% e tela sem apagar sozinha.
- Para B2, P5 usa o próprio celular, com o app nunca aberto e sem o link de convite.
- As datas e horas das sessões ficam anotadas, para separar dos dados de uso os eventos gerados pelo teste.

### Abertura (5 min, em todas as sessões)
Texto para o moderador:

> Obrigado por topar. Hoje quem está sendo testado é o app, não você: se algo travar, é problema dele, e é exatamente isso que eu quero ver. Vou pedir algumas coisas e queria que você fosse falando em voz alta o que está pensando, o que procura, o que esperava que acontecesse. Eu não vou ajudar durante as tarefas, porque quero ver o que acontece quando eu não estou por perto; no final eu explico tudo. Posso gravar a tela e o áudio? A gravação fica comigo, serve só para eu rever, e eu apago depois de escrever o resultado. Nos registros você vira um código, sem nome. Você pode parar a qualquer momento.

O moderador demonstra o pensar em voz alta por 30 segundos, com outro app qualquer.

### Parte A: a mesa (partida real, 60 a 90 min)

Cada tarefa é pedida num momento de pausa natural do jogo, a uma pessoa que esteja de frente para o próprio assento.

**A1. Montar a mesa.** (para P1)
> Vocês quatro vão jogar agora, com estes decks. Deixa a mesa pronta para começar.
- Sucesso: 4 assentos com o jogador e o deck certos, partida iniciada.
- Tempo máximo: 5 min.
- Anotar: tempo, quantos "Adicionar jogador", se procurou o próprio nome, onde hesitou.

**A2. Ajustes de vida durante o jogo.** (observação, sem tarefa)
- Anotar cada ajuste errado e corrigido, e quem corrigiu.
- Anotar danos de 5 ou mais pontos: quantos toques, se alguém desistiu no meio, se a mesa reclamou da demora.
- Anotar quando alguém pergunta "de quem é a vez?" ou "quanto você tem?" em voz alta.

**A3. Dano de comandante.** (para quem acabou de levar dano de comandante, ou provocado: "o comandante de P2 acabou de te bater 6")
> O comandante de [P2] acabou de te bater [6]. Registra isso.
- Sucesso: 6 de dano de comandante de [P2] em quem levou, e a vida descontada.
- Tempo máximo: 2 min.
- Anotar: se foi pela rosca ou pelo assento, se escolheu a origem certa, se confundiu nome de jogador com nome de comandante.

**A4. Veneno.** (provocado)
> Você acabou de levar 2 de veneno. Registra.
- Sucesso: 2 de veneno no assento certo, e o assento volta a mostrar a vida.
- Tempo máximo: 2 min.
- Anotar: se descobriu o deslize sozinho, se tocou no veneno achando que era vida (e vice-versa) nos 5 minutos seguintes.

**A5. Ler de longe.** (para a pessoa sentada mais longe do assento de outra)
> Sem pegar o celular: quanto de vida tem [P3]? E de quem é a vez agora? Alguém já está fora?
- Sucesso: as três respostas certas sem se levantar nem girar o celular.
- Anotar: o que a pessoa fez para ler (inclinou, levantou, pediu para girar).

**A6. Trocar de lugar.** (provocado no intervalo)
> [P2] e [P4] trocaram de cadeira. Ajusta a mesa.
- Sucesso: os dois assentos trocados, com vidas e danos preservados.
- Tempo máximo: 2 min.

**A7. Recomeçar a mesa montada errado.** (logo depois de A1, antes do primeiro turno, com outra pessoa)
> Ops, o deck de [P3] era outro. Começa de novo sem essa partida contar para nada.
- Sucesso: a partida errada não fica no histórico nem no ranking, e a mesa certa é montada.
- Tempo máximo: 3 min.
- Anotar: o que a pessoa tenta. Hoje o app só fecha a mesa com um vencedor declarado; se ela declarar um vencedor para sair, anotar como falha.

**A8. Encerrar.** (no fim real da partida)
> A partida acabou. Fecha a mesa.
- Sucesso: o vencedor real gravado.
- Tempo máximo: 2 min.
- Anotar: se a pessoa conferiu o vencedor ou confirmou o que veio marcado; se alguém da mesa interveio.

### Parte B: sessões individuais (20 min)

**B1. Achar o ranking.** (P1 a P5, no próprio celular)
> Quem está ganhando mais no seu grupo este mês?
- Sucesso: chegar ao ranking do playgroup e dizer o nome certo.
- Tempo máximo: 2 min.

**B2. Chegar sozinho a uma mesa.** (P5 e P6, que nunca abriram o app)
> Um amigo comentou que existe um app para contar vida e registrar quem ganha no Commander, o MTG Track. Você quer usar com o seu grupo na próxima partida. Começa daqui. (o moderador entrega o celular da pessoa no navegador, com o endereço do app digitado)
- Sucesso: conta criada, PIN criado, playgroup criado, convite pronto para mandar e uma mesa de teste montada com ela mesma no assento.
- Tempo máximo: 12 min. O e-mail do PIN chega na caixa da própria pessoa.
- Anotar: o tempo até cada marco, onde parou, o que disse ao ver o e-mail do PIN, se entendeu o que é playgroup.

**Depois de cada tarefa:** a pergunta de facilidade única, numa escala de 1 a 7:
> De 1 (muito difícil) a 7 (muito fácil), quanto foi fácil fazer isso?

### Encerramento (5 min)
- Qual momento foi o mais chato? E o melhor?
- Tem alguma coisa que eu deveria ter perguntado e não perguntei?
- Explicar o que estava sendo testado e responder às dúvidas.

## Logística
- **Gravação:** gravação de tela nativa do celular, com áudio. Na parte A, também um celular apoiado gravando a mesa de cima, só se os quatro concordarem.
- **Consentimento:** verbal e gravado no início, com o texto da abertura. Ninguém é gravado sem dizer sim.
- **Dados:** códigos P1 a P6 nas anotações e no relatório; gravações apagadas depois da síntese; nenhum nome nos arquivos do repositório.
- **Agradecimento:** a pizza da noite de jogo por conta do moderador; para P5 e P6, que vêm de outro grupo, o mesmo convite para a noite.
- **Observador:** se houver um segundo membro da Magicria fora da partida, ele anota com a ficha abaixo, e o moderador conduz. Observador não fala durante as tarefas.

### Ficha de anotação

| Hora | Participante | Tarefa | O que aconteceu | Disse em voz alta | Gravidade (1 a 4) |
|---|---|---|---|---|---|
| | | | | | |

Gravidade:
- **1:** notou, sem atraso;
- **2:** atrasou, mas recuperou sozinho;
- **3:** precisou de várias tentativas ou de ajuda da mesa;
- **4:** não concluiu.

Cada achado recebe a gravidade de duas pessoas, o moderador e o observador, separadamente; a divergência é discutida na síntese.

### Resultado por tarefa

| Tarefa | P1 | P2 | P3 | P4 | P5 | P6 |
|---|---|---|---|---|---|---|
| Resultado (sucesso / com ajuda / falha) | | | | | | |
| Tempo | | | | | | |
| Facilidade (1 a 7) | | | | | | |

## Perguntas em aberto
- O resultado do dado e as mudanças de vida chegam a quem usa leitor de tela? O teste não tem participante com leitor de tela; esses itens do backlog (11 a 15) pedem uma sessão própria.
- Mesas de 5 e 6 jogadores e celulares pequenos se comportam como a mesa de 4 do teste?
- Grupos que jogam em loja, com luz e barulho diferentes, leem a mesa da mesma forma?
