# Pesquisa de usabilidade, rodada 1

## Achados

### A mesa grava um vencedor que ninguém escolheu e não deixa sair sem vencedor
- **Observação:**
  - Na partida com 5 jogadores, quem encerrou confirmou o vencedor que já vinha marcado, sem conferir [Partida].
  - Na mesma partida, quando foi preciso sair da mesa sem vencedor, o grupo travou: não achou como sair, e o único caminho era declarar um vencedor [Partida].
- **Inferência:** o diálogo de encerrar é lido como um "ok" final, não como uma escolha. A falta de saída sem vencedor obriga a mesa a escolher entre ficar presa e gravar um resultado falso.
- **Implicação:** o encerramento abre sem ninguém marcado, a escolha do vencedor é feita tocando no assento dele (decisão de 2026-12-07) e existe uma saída que descarta a partida ou a fecha sem vencedor, fora do ranking.

### O veneno é achado por acaso e cai no contador errado
- **Observação:** na partida, o grupo descobriu os contadores por acaso. Quem quis marcar veneno marcou outro contador e achou que era veneno; o erro só apareceu depois [Partida].
- **Inferência:** o deslize que troca o contador não é descoberto de propósito, e, uma vez no modo de contador, o assento não deixa claro qual contador está ativo. O resultado é um placar errado que a mesa acredita estar certo.
- **Implicação:** cada contador tem um caminho visível e nomeado a partir do assento, sem depender do deslize, e o modo ativo se distingue da vida pela forma, não só por um rótulo pequeno, voltando sozinho para a vida. Ver também "A mesa não se lê a partir do lugar de cada jogador".

### O dano de comandante não é encontrado e, quando é, se perde no caminho
- **Observação:** na partida, o registro de dano de comandante falhou nas quatro frentes [Partida]:
  - o grupo não sabia que ficava na rosca;
  - não sabia qual comandante era de quem;
  - se perdeu entre vítima, origem e +1;
  - os nomes na rosca saíam cortados ou de lado.
- **Inferência:** o fluxo atual pede que a mesa lembre a ligação entre jogador e comandante e leia nomes de lado, no meio do combate. É a mesma geometria errada da rosca e do encerramento.
- **Implicação:** o dano de comandante parte do assento atingido e escolhe a origem apontando para o assento de quem bateu (decisão de 2026-12-07), com jogador e comandante juntos na origem.

### A mesa não se lê a partir do lugar de cada jogador
- **Observação:** na partida com 5 jogadores [Partida], o grupo teve dificuldade de ler, do próprio lugar:
  - as vidas dos outros;
  - os contadores, como o veneno;
  - os nomes dos assentos;
  - quem estava fora.
  
  A sugestão do grupo foi identificar cada assento pelo comandante.
- **Inferência:** com 5 assentos, as placas encolhem e tudo o que não é o numeral (nome em 10 px, "FORA" em 9 px, contadores pequenos) desaparece a distância. A arte do comandante, que o grupo elogiou, já é o que cada um reconhece como "o seu lugar".
- **Implicação:** o assento se identifica pelo comandante (arte e nome) mais do que pelo nome do jogador; nome, contadores e o estado de fora ganham tamanho que escala com a placa, e o eliminado se lê como fora de longe.

### A variação de vida some rápido demais, e o dano grande pede muitos toques
- **Observação:** na partida, o grupo reclamou que o dano ou a cura somem da tela rápido demais e pediu que segurar o dedo diminua de 5 em 5 [Partida].
- **Inferência:** a variação acumulada é a forma de a mesa conferir o que acabou de acontecer; quando some antes de todos olharem, a mesa perde a confirmação. Ajustar de 1 em 1 um dano de combate é lento.
- **Implicação:** a variação acumulada fica visível por mais tempo, e segurar o dedo aplica 5 por passo, com a variação mostrando o total.

### Fora da mesa, os caminhos funcionam
- **Observação:**
  - Montar a mesa de 5 foi tranquilo [Partida].
  - Duas ou mais pessoas acharam o ranking sozinhas e entenderam o que viram [Sessões].
  - Duas ou mais pessoas que nunca tinham usado o app criaram conta, criaram o PIN e o playgroup e chegaram até a mesa sem ajuda [Sessões].
  - A arte do comandante no assento foi o ponto elogiado [Partida].
- **Inferência:** o atrito está dentro da partida, não na entrada nem na consulta. A suspeita de que montar a mesa custava caro não se confirmou com este grupo.
- **Implicação:** a próxima rodada de mudanças se concentra na mesa; montar a mesa e a entrada sem convite descem de prioridade, e a arte do comandante é preservada e ganha papel de identidade do assento.

## Método
Teste presencial em dezembro de 2026, com uma partida real de Commander com 5 jogadores da Magicria e o celular do Guilherme no meio da mesa [Partida]. Também houve uso individual: duas ou mais pessoas procuraram o ranking e duas ou mais entraram no app pela primeira vez, sem convite [Sessões]. As observações vêm do relato do moderador, sem contagem por pessoa.

## Perguntas em aberto
- Quantos dos 5 jogadores caíram em cada problema da mesa?
- Trocar de lugar pela rosca funciona? Ninguém usou no teste.
- A mesa deixa claro de quem é a vez? Ninguém reclamou, mas ninguém foi perguntado.
- Quem usa leitor de tela registra vida, veneno e o resultado do dado?
- Uma mesa de 6 em celular pequeno se lê pior que a de 5?
