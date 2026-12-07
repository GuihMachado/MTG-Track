# Fluxo de montar a mesa e voltar a ela

## Problem Statement
A partida começa no painel: alguém toca em Nova partida, escolhe quem senta e com qual deck, e a mesa abre. Este fluxo cobre a Onda 4 do [backlog](backlog.md) (#16–19) e os rótulos da Nova partida (#15). Hoje ele tem quatro tropeços:
- **Recomeçar a mesma mesa custa tudo de novo.** Uma mesa de 4 leva uns 12 toques. A tela abre com 2 assentos vazios, o dono do celular não vem preenchido e a última mesa não é lembrada [avaliacao-mesa-entrada.md].
- **A mesa aberta some do painel.** Ela aparece só como uma linha da lista, com um "Voltar" âmbar pequeno, e só se estiver entre as 5 partidas mais recentes [crítica F17].
- **O assento incompleto não é apontado.** O aviso é um toast genérico que não diz qual assento falta [avaliacao-mesa-entrada.md].
- **O playgroup sem outros jogadores é um beco.** O assento 2 só oferece a própria pessoa, e o aviso ainda manda "cadastrar" jogadores, um caminho que não existe mais [dados-e-nativo-fase1.md].

Montar a mesa não é o problema maior: no teste, a mesa de 5 foi montada sem dificuldade [pesquisa-r1.md]. Por isso o fluxo encurta o caso mais comum, que é repetir a mesa de sempre, e deixa o resto como está.

## User Context & Variations
- **O grupo de sempre.** A Magicria joga quase sempre com as mesmas pessoas. Repetir a última mesa, trocando no máximo um deck, é o caso comum.
- **Mesa nova.** Outras pessoas ou outros decks: monta assento a assento, como hoje, já com o dono no assento 1.
- **Com mesa aberta.** Pode haver uma partida aberta, deste ou de outro celular. Ela não impede começar outra (decisão de Guilherme, 2026-12-07): o painel só avisa e oferece a volta.
- **Playgroup só com o dono.** Recém-criado, ainda sem convidados. A montagem não tem com quem montar, e o caminho é convidar.
- **Retrato.** O painel e a Nova partida são usados em retrato. Só a mesa deita.
- **Leitor de tela.** Cada controle da Nova partida diz a qual assento pertence.

## Screen-by-Screen Flow

### 1. Painel
O ponto de partida. A ação principal é **Nova partida**: a pílula no rodapé, no celular, e o botão na barra de cima, no computador. Isso vale com mesa aberta ou sem ela.

Saídas:
- Nova partida → 3;
- cartão da mesa aberta → 2.

### 2. Painel com mesa aberta
Existe porque a mesa aberta precisa ser vista antes de qualquer outra coisa. No topo do painel, acima do deck da vez, aparece um cartão:
- **Título:** "Mesa aberta".
- **Linha de apoio:** quantos jogadores e há quanto tempo ("4 jogadores · há 35 min").
- **Comandantes:** em linha, para a mesa reconhecer de qual partida se trata.
- **Ação:** **Voltar à mesa**, com peso de botão, e não um link âmbar.

Com mais de uma partida aberta, o cartão mostra a mais recente e uma linha "Mais 2 mesas abertas", que leva à lista de Partidas. Lá cada uma tem Voltar e Encerrar.

A pílula Nova partida continua no rodapé. Começar outra não fecha a aberta.

Saídas:
- Voltar à mesa → mesa;
- Nova partida → 3;
- Mais N mesas abertas → Partidas.

### 3. Nova partida
A tela abre já com **você no assento 1**, com o seu nome e o deck que você levou por último, e um assento 2 vazio.

Se você já jogou neste playgroup, um cartão **Mesma mesa da última vez** aparece acima dos assentos:
- **O que mostra:** os comandantes e os jogadores da sua última partida, em ordem, e a vida inicial dela ("40 de vida").
- **Ao tocar:** ele repõe os assentos, os decks e a vida inicial, e a tela rola até Começar partida.
- **Depois de usado:** o cartão some. Daí para frente, a mesa se ajusta assento a assento como de costume.

Cada assento é um grupo com o rótulo "Assento N" e tem dois seletores: jogador e deck. O X remove o assento.

Ajustes da mesa:
- **Vida inicial:** os valores ficam à vista (20, 30, 40, 50), num grupo de rádio, e um toque escolhe (antes era um ciclo cego).
- **Primeiro turno:** Sortear ou Eu escolho, ainda no mini-cartão que alterna com um toque (o grupo "Sortear · Eu escolho" do copy deck ficou para depois: resíduo R11 do plano montar-mesa).
- **4Fun:** como hoje.

Saídas:
- Começar partida com tudo escolhido → mesa;
- Começar partida com assento incompleto → 4;
- playgroup só com você → 5.

### 4. Assento incompleto
Existe porque o toast genérico não diz o que falta. Ao tocar em Começar partida com algum assento incompleto:
1. a tela rola até o primeiro assento incompleto e põe o foco no seletor que falta;
2. todos os assentos incompletos ganham a marca (borda e anel da placa em cor de perigo) e uma linha embaixo dos seletores: "Falta escolher o deck" ou "Falta escolher o jogador";
3. o leitor de tela anuncia "Faltam 2 assentos. Assento 3: falta escolher o deck." (com um só: "Falta 1 assento. …").

Antes do primeiro toque em Começar, jogador ou deck vazio não aparecem marcados: a montagem não acusa erro no meio do caminho.

O botão Começar partida continua ativo, para que o toque sempre explique o que falta. A marca some assim que o assento fica completo.

Jogador repetido aparece na hora, sem esperar Começar: os dois assentos ficam marcados, e a linha "Ana já está no assento 1" vai no assento de número maior.

### 5. Playgroup só com você
Existe porque o aviso atual manda "cadastrar" jogadores, um caminho que não existe mais. Quando a lista de jogadores do playgroup tem só você, o assento 2 vira um estado vazio:
- **Título:** "Só você no Magicria por enquanto".
- **Texto:** "Convide quem joga com você. Quem entrar pelo link já aparece aqui."
- **Ação:** **Convidar a mesa**, dentro da mesma placa, que abre a gestão do playgroup já rolada até o Link de convite (`/playgroup#convite`).

O assento 1 continua com você e é o único: Adicionar jogador não aparece. Começar partida fica desabilitado, com texto e ícone apagados e o nome acessível "Começar partida: convide alguém para jogar".

Saídas:
- Convidar a mesa → convite do playgroup;
- voltar da gestão → 3, já com os novos membros na lista.

## Interaction Specifications
| Elemento | Ação | Resposta | Observação |
|---|---|---|---|
| Cartão da mesa aberta | Toque em Voltar à mesa | Abre a mesa daquela partida | Grava a partida como a mesa deste celular, como o Voltar de hoje |
| Cartão da mesa aberta | Toque fora do botão | Abre o detalhe da partida | Igual à linha de hoje |
| Mesma mesa da última vez | Toque | Repõe assentos, decks e vida inicial; rola até Começar partida | Jogador que saiu do playgroup ou deck apagado → o assento vem vazio e marcado como em 4 |
| Mesma mesa da última vez | Deck já em outro assento | Não acontece: a última mesa não repetia deck | — |
| Vida inicial | Toque num valor | Seleciona; o anterior se desmarca | Grupo de rádio para o leitor de tela |
| Começar partida | Toque com assento incompleto | Rola, foca e marca o primeiro incompleto | O botão nunca fica cinza por assento incompleto, só com menos de 2 assentos |
| Remover assento | Toque no X | Remove o assento | Nome acessível: "Remover Ana do assento 2" |
| Convidar a mesa | Toque | Abre a gestão do playgroup no convite | Só aparece com o playgroup só com o dono |

## Multi-Channel Map
- **Link de convite** (fora do app): quem recebe entra no playgroup e passa a aparecer na lista de jogadores da Nova partida de quem convidou.
- **Outro celular:** uma mesa aberta em outro celular aparece no cartão do painel de qualquer membro que jogue nela, e Voltar à mesa a traz para este celular.
- **Computador:** o mesmo fluxo; o cartão da mesa aberta fica no topo da coluna principal.

## Open Questions
- **Quantos assentos por padrão.** Hoje são 2, e este fluxo mantém isso: você e um vazio. A avaliação sugere 4, a mesa mais comum de Commander. Com a última mesa a um toque, o padrão importa menos.
- **De onde vem a "última mesa".** Pode vir da sua última partida no servidor, que funciona em qualquer celular, ou do que este celular guardou. Recomendação: do servidor, a última partida de que você participou neste playgroup.
- **Mesas abertas esquecidas.** Sem impedir começar outra, partidas podem ficar abertas para sempre. O cartão as mantém à vista. Fechar sozinho depois de um tempo fica para depois.
