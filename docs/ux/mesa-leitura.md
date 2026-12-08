# Mesa: leitura e acessibilidade

Pacote da Fase 4 com o que sobrou da mesa no [backlog](backlog.md) (seção "Situação em 2026-12-07"). Vale para a mesa centrada no assento, já em produção. O fluxo da mesa não muda: ele continua o de [journey-mesa-assento.md](journey-mesa-assento.md). Este documento descreve só o que muda nele.

## Decisões de Guilherme (2026-12-08)
- **A mesa não mostra de quem é a vez (#10).** Continua só o número do turno. O grupo controla a vez de cabeça.
- **Os gestos são ensinados só no menu (#31).** Uma opção "Gestos" no menu da mesa abre um painel com os gestos. Nada aparece sozinho.
- **A rosca não vira para quem tocou (#6).** O app não tem como saber quem tocou no centro, então a rosca e os painéis do centro continuam como hoje.
- **A mesa não ganha anúncios para leitor de tela (#11, #12).** O resultado do dado, a troca de turno e quem saiu não são anunciados.

## O que muda

### 1. Submenu Cor na ordem dos lugares (#7)
As fatias de Cor seguem a posição de cada assento na mesa, no sentido do relógio, como os assentos aparecem na tela. Hoje seguem a ordem da lista.

### 2. Texto legível do próprio lugar (#8, #9, #34)
- **Piso de 12 px** em todo texto da mesa: "TURNO" no centro (hoje 7 px), legendas das fatias (hoje 9,5–10 px), cabeçalho e linha de apoio do assento na mesa de 5–6 (hoje 11 px).
- **Nomes cortados pela largura, com reticências,** e não por contagem de letras: o resultado de "Quem começa" e as fatias de Cor. No centro da rosca, o nome encolhe até 2 linhas antes de cortar.
- **Numeral de 4 dígitos ou com sinal negativo** encolhe para caber na placa, como já encolhe com o número de assentos.
- **Selos de contador** quebram em linhas; todos aparecem, sem selo "+N" (decisão sem-selo-mais, H.2).

### 3. Foco pelo teclado (#13, #39)
Vale para quem usa a mesa com teclado, como no computador.
- Abrir a rosca pelo teclado põe o foco na primeira fatia. O foco fica preso nela, e fechar devolve o foco ao centro da mesa.
- Os painéis do centro (Gestos, Recomeçar, Quem venceu?, Fechar sem vencedor) seguem a mesma regra.
- O anel de foco aparece sempre que o foco vem do teclado, inclusive em celular (`:focus-visible`). Hoje ele some em telas de toque.

### 4. Resposta ao toque (#27)
As fatias da rosca e o centro da mesa respondem ao toque na hora: afundam levemente enquanto o dedo está neles, sem esperar soltar. Com movimento reduzido, só a cor muda.

### 5. Gestos no menu (#31)
A rosca ganha uma sétima fatia, **Gestos**, entre Dado e Salvar. Ela abre um painel no centro, na mesma orientação dos outros painéis do centro, com:
- título;
- uma linha por gesto, com um pictograma simples ao lado;
- o botão Entendi, que fecha o painel.

O painel não aparece sozinho em momento nenhum.

### 6. Salvar diz que a mesa se salva sozinha (#35)
Antes do primeiro salvamento, a fatia Salvar fica sem apoio (decisão salvar-sem-apoio, H.3.1: "a cada 10 min" prometia mais do que o automático faz). Depois do primeiro, continua "salva às 21:40".

## Estados
| Estado | Onde | O que a pessoa vê | Severidade |
|---|---|---|---|
| Muitos contadores | Assento com mais de 6 contadores acima de zero na mesa de 6 | Os selos quebram em linhas, todos à mostra | Minor |
| Vida com 4 dígitos | Vida acima de 999 ou abaixo de −99 | O numeral encolhe até caber sem cortar | Minor |
| Movimento reduzido | Toque em fatia ou no centro | Sem afundar; só a cor muda | Minor |
| Painel Gestos aberto e toque fora | Toque na mesa atrás do painel | O painel fecha, como a rosca | Minor |

## Textos
| Elemento | Texto visível |
|---|---|
| Fatia Gestos | Gestos |
| Fatia Gestos, apoio | como usar |
| Painel, título | Gestos da mesa |
| Toque | Toque na direita do seu assento soma 1; na esquerda, tira 1. |
| Segurar | Segure para somar ou tirar 5 de cada vez. |
| Deslize para você | Deslize na sua direção para ver veneno e outros contadores. |
| Deslize de lado | Deslize de lado para o dano de comandante de cada oponente. |
| Desfazer | Toque na variação para desfazer. |
| Turno | Toque duplo no centro da mesa passa o turno. |
| Botão | Entendi |
| Salvar, antes do primeiro salvamento | (sem apoio) |
| Selo de excesso | +3 |

## Como ficou no app (2026-12-08)
Em produção desde 2026-12-08. A chave `mesaLeitura` e o caminho antigo saíram do código no mesmo dia: o pacote vale sempre, e `?leitura=` não faz mais nada. A chave `mesaAssento` e a mesa antiga também saíram em 2026-12-08, então não existe mais mesa sem o pacote. As decisões duradouras estão em `docs/decisions.md`; as de implementação ficaram no plano, removido (recuperável por `git log --diff-filter=D -- .claude/plan/mesa-leitura`).
- **Piso medido na tela.** A rosca é desenhada a 360 px num viewBox de 400; o texto vai a 13,4 unidades para dar 12 px na tela. O apoio das fatias e a legenda do centro passam a sans, sem maiúsculas espaçadas: em mono, "salva às 21:40" não cabe nas 7 fatias.
- **Nome no centro.** Uma linha se couber; senão encolhe ao piso e vai a 2 linhas com reticências. Um nome em que cada palavra é maior que o furo fica com as duas linhas cortadas (resíduo).
- **Numeral.** Encolhe a partir de 3 caracteres, para não encostar no − e no + na mesa de 6. Vida negativa não aparece: vida 0 ou menos continua mostrando FORA.
- **Selos.** Quebram em linhas, sem "+N". Na rosca, a legenda do centro é só o relógio (o turno já está na fatia) e o resultado do dado diz "Limpar", ambos numa linha.
- **Foco.** O anel só aparece quando a última entrada foi o teclado (Tab, setas, Enter ou Espaço), também em celular; um toque apaga. Em Quem venceu?, o foco circula pela mesa inteira, porque a escolha é feita nos assentos. Nos painéis o foco começa no primeiro botão.
- **Dica do modo Lugar:** "Tocar para trocar" sobe para 12px (só existe no assento antigo; a mesa nova usa a faixa do topo).
- **Sem contorno quadrado:** fatias, centro da rosca e moeda nunca mostram o contorno do navegador; o anel de teclado é traço de 2,5 unidades.
- **Toque.** Fatias e centro da rosca afundam enquanto o dedo está neles; o centro da mesa já afundava.

## Fora deste pacote
- **Mostrar de quem é a vez (#10):** decidido que não.
- **Rosca e painéis virando para quem tocou (#6):** decidido que não.
- **Anúncios ao leitor de tela (#11, #12):** decidido que não.
- **Resíduos da mesa (#44–50):** Guilherme vai resolver depois.
