# MTG Track: a mesa centrada no assento

## Context
O MTG Track é o companheiro de mesa com memória do grupo: a tela que conta a vida grava a partida no playgroup, e o histórico e o ranking existem sem ninguém anotar [PRODUCT.md, Positioning]. Durante a partida, um celular fica deitado no meio da mesa e é tocado por 2 a 6 pessoas, de vários lados, com uma mão, com a atenção no jogo [context-mtg-track.md, Users]. A mesa disputa espaço com os contadores de vida avulsos (Lifetap e semelhantes) e com papel e caneta.

Hoje cada assento é uma placa com a arte do comandante, a vida em numeral grande e o nome do jogador em letra miúda. O que não é vida mora em gestos escondidos (deslize para contadores, toque duplo para turno) e na rosca, um menu circular no centro que abre sempre em retrato, com 8 comandos, entre eles encerrar e dano de comandante [avaliacao-mesa-entrada.md; backlog.md, ondas 1 e 2].

## Gap
A mesa grava placar errado sem que ninguém perceba e sem saída limpa. Numa partida real com 5 jogadores [pesquisa-r1.md]:
- quem encerrou confirmou o vencedor que já vinha marcado;
- o grupo travou ao precisar sair sem vencedor;
- quem quis marcar veneno marcou outro contador achando que era veneno;
- o dano de comandante falhou nas quatro frentes: ninguém achou onde ficava, ninguém sabia de quem era cada comandante, os passos se perderam e os nomes na rosca saíam ilegíveis.

Do próprio lugar, o grupo não lia vidas, contadores, nomes nem quem estava fora, e a variação de vida sumia antes que a mesa conferisse.

O que liga esses problemas é a geometria. A mesa não tem "embaixo", mas os comandos que mudam o placar ficam num menu de retrato e em listas de nomes, longe do assento a que se referem.

Os contadores avulsos não gravam histórico, e o papel não grava nada; nenhum dos dois liga o placar da mesa ao ranking do grupo. Por isso, um placar errado no MTG Track custa mais que num contador avulso: ele entra no ranking.

## Opportunity
Para a mesa recorrente que já usa o app, toda partida passa por estes momentos (contadores, dano de comandante, encerrar), e o ranking só vale se o placar for verdadeiro [context-mtg-track.md, Users; PRODUCT.md, Product Principles 2].

O momento é agora por três razões:
- o teste com o grupo deu a evidência que faltava [pesquisa-r1.md];
- a entrada e a montagem da mesa funcionaram e saem do caminho;
- a Fase 3 do roteiro desenha a estrutura antes do redesenho visual da Fase 5, então a decisão de geometria entra antes do visual, não depois.

## Goals
- O placar gravado é o que aconteceu: o vencedor é escolhido de propósito, e uma partida que não deve contar sai sem entrar no ranking.
- Cada jogador registra, a partir do próprio assento, o que acontece com ele: vida, contadores e dano de comandante, sem decorar gesto nem ler nomes de lado.
- Do próprio lugar, cada jogador lê de quem é cada assento, quanto ele tem, quem está fora e o que acabou de mudar.
- A mesa continua sendo uma tela: nada do que é de um assento exige tirar o celular do meio da mesa.

## Constraints
- **Aparelho compartilhado:** a leitura é de vários ângulos e nenhum controle depende de quem é o dono do celular [context-mtg-track.md, Users].
- **Mesa de 2 a 6 assentos** num celular de 375px de largura. Com 6 assentos, cada placa tem um sexto da tela.
- **Alvo de toque de 44px; WCAG 2.2 AA**, incluindo alternativa a todo gesto de deslize (2.5.1) e mensagens de status para leitor de tela [context-mtg-track.md, Constraints].
- **Funciona sem rede** e salva quando a rede volta; o formato salvo da mesa (`table-state`) precisa aceitar o que mudar.
- **Comandante vem da Scryfall**, com a arte que o deck já tem; o assento não pede nada a mais na montagem.
- **Uma pessoa desenvolve e testa.** Mudança grande sobe atrás de chave desligada; wireframe e direção visual são aprovados como página antes do código.
- **Ética:**
  - ajuste de vida sem confirmação e com desfazer;
  - encerrar e eliminar com atrito proporcional;
  - ranking sem humilhação [context-mtg-track.md, Ethical stance].

## Guiding Principles
1. **O que é de um jogador acontece no assento dele.** Vida, contadores, dano recebido, vitória e eliminação partem do assento; o centro fica com o que é da mesa inteira (turno, dado, salvar, recomeçar).
2. **Apontar, não ler.** Quando a escolha é "quem", a resposta é tocar no assento, não escolher um nome numa lista.
3. **O assento é o comandante.** A arte e o nome do comandante identificam o lugar; o nome do jogador vem junto, nunca sozinho.
4. **O placar só muda de propósito e sempre se confere.** Nada vem marcado por padrão, toda mudança fica visível tempo bastante para a mesa ver, e todo ajuste se desfaz.

## Key Assumptions & Open Questions
**Apostas:**
- **Tocar o assento é descoberto sem ensinar.** Se a mesa não acha o caminho a partir do próprio assento, o redesenho só troca um gesto escondido por outro. Está errada se, no próximo teste, menos de 4 de 5 jogadores registram veneno e dano de comandante na primeira tentativa sem ajuda.
- **O comandante identifica o assento melhor que o nome do jogador.** Se o grupo reconhece as pessoas e não os decks, a arte vira ruído. Está errada se, lendo de longe, a mesa erra mais de quem é cada assento com o comandante em destaque do que com o nome.
- **Escolher o vencedor tocando no assento é tão rápido quanto confirmar e mais correto.** Se exigir uma escolha deixa o encerramento lento, a mesa fecha o app sem encerrar. Está errada se cresce o número de mesas abertas há mais de 24 horas sem encerramento [metrics-mtg-track.md].
- **Uma placa de um sexto da tela comporta vida, contadores visíveis e o caminho para os comandos do assento.** Se não comportar, a mesa de 6 precisa de outro desenho. Está errada se a mesa de 6 num celular de 375px não mostra vida e contadores legíveis a um metro.
- **Segurar o dedo para ajustar de 5 em 5 não gera erro.** Se o toque comprido disparar sem querer, o placar erra mais. Está errada se a correção de ajuste em até 3 segundos passar de 5% dos ajustes [metrics-mtg-track.md].

## Proposed Scope (Phase 1)
**Entra:**
- encerrar escolhendo o vencedor no assento, sem ninguém marcado;
- fechar a partida sem vencedor: ela fica no histórico, marcada como fora do ranking;
- qualquer pessoa à mesa encerra ou fecha sem vencedor, porque o celular é compartilhado;
- contadores criados e trocados a partir do assento, com o modo ativo inconfundível e volta automática para vida;
- dano de comandante a partir do assento atingido, com a origem escolhida apontando o assento de quem bateu;
- o assento identificado pelo comandante, com nome, contadores e "fora" legíveis de longe;
- a variação de vida visível por mais tempo;
- segurar para ajustar de 5 em 5;
- a rosca reduzida ao que é da mesa inteira;
- para tudo o que está acima, a alternativa a gesto, o foco e o anúncio ao leitor de tela [backlog.md, onda 3].

**Espera:**
- de quem é a vez (ninguém reclamou no teste);
- trocar de lugar (ninguém usou);
- o sistema visual, na Fase 5.
