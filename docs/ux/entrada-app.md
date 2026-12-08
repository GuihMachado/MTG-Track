# Entrada e app inteiro

Pacote da Fase 4 com o que sobrou da entrada e do app inteiro no [backlog](backlog.md), na seção "Situação em 2026-12-07". Os fluxos não mudam: o documento descreve só o que muda neles. Os rascunhos estão em [wireframes-entrada-app.html](wireframes-entrada-app.html).

## Decisões de Guilherme (2026-12-08)
- **As confirmações de apagar e sair ficam como estão (#28).** Continuam no aviso com Confirmar e Cancelar, que some em 10 s.
- **Não há cuidado específico com leitor de tela, nem fora da mesa (#28, #39).** O PIN e os erros continuam como hoje para o leitor de tela.
- **O app instalado não ganha puxar-para-atualizar (#41).**

## O que muda

### 1. O cabeçalho não pisca na carga (#26)
Em toda carga fria, o cabeçalho aparece e some, e a tela pula 56 px. Nas telas de entrada isso dá um CLS de até 0,14.
- O cabeçalho já nasce certo para a rota da primeira tela, como o fundo do painel já nasce.
- Nada muda depois da primeira navegação.

### 2. O erro da API fica escrito na tela de entrada (#28)
Vale para Entrar, Criar conta, Recuperar PIN e Criar PIN.
- O erro devolvido pela API aparece numa linha logo acima do botão principal, com o mesmo texto que hoje vai ao aviso.
- Quando há uma segunda frase de ajuda, ela vem embaixo.
- Nessas telas, o aviso de erro sai.
- A linha some quando a pessoa mexe num campo ou toca no botão de novo.
- Os erros de campo continuam como estão: ao lado do campo, depois que a pessoa passou por ele.

### 3. Textos (#37, #42)
- A assinatura do Entrar deixa "uso pessoal · sem anúncios" e passa a "grátis · sem anúncios". Sobe de 10 px para 12 px.
- O exemplo do campo Nome na mesa deixa "Machadao" e passa a "Como te chamam na mesa", o mesmo do Perfil.
- O app escreve "E-mail", com hífen, em rótulos e frases. Hoje o Perfil diz "Email" e algumas frases dizem "email".

### 4. Botões respondem ao toque (#27)
- Todo botão do app afunda de leve enquanto o dedo está nele, como as fatias da rosca. Hoje só o mouse vê resposta.
- Com movimento reduzido, só a cor muda.

### 5. As telas de entrada abrem mais rápido (#30)
- **Meta:** LCP abaixo de 2,5 s nas telas de entrada (hoje 3,2 a 3,8 s), medido como na linha de base.
- **Como:** tirar da carga inicial o JavaScript que a entrada não usa (hoje 120 KiB).
- Nada muda na tela.

### 6. Sensação de app instalado (#38, #41)
- Com uma folha aberta (Nova partida, PIN), o dedo rola só a folha, e a página de trás fica parada.
- Segurar o dedo numa linha de partida não seleciona o texto.
- O teclado mostra "Próximo" e "Entrar" (ou "Enviar") nos campos de Entrar, Criar conta e Recuperar PIN.
- A confirmação de apagar o playgroup não corrige nem põe maiúscula no que a pessoa digita.

## Estados
| Estado | Onde | O que a pessoa vê | Severidade |
|---|---|---|---|
| PIN recusado | Entrar | "E-mail ou PIN inválidos." acima do botão, com a ajuda do PIN embaixo; as casas do PIN limpas | Maior |
| Muitas tentativas | Entrar | O texto da API (429) acima do botão | Maior |
| Sem rede | Entrada | O texto de sempre para falta de conexão, acima do botão | Maior |
| Erro corrigido | Entrada | A linha some quando a pessoa mexe num campo | Menor |
| Movimento reduzido | Qualquer botão | Sem afundar; só a cor muda | Menor |

## Textos
| Elemento | Texto visível |
|---|---|
| Assinatura do Entrar | grátis · sem anúncios |
| Exemplo do Nome na mesa | Como te chamam na mesa |
| Rótulo e frases | E-mail, e-mail |
| PIN recusado | E-mail ou PIN inválidos. |
| Ajuda do PIN recusado | Recebeu o PIN por e-mail? Ele vale 24 horas e só uma vez. |
| Cadastro sem resposta | Não foi possível concluir o cadastro. |
| Entrar sem resposta | Não foi possível entrar agora. |

## Fora deste pacote
- **Confirmações em painel (#28):** decidido que não.
- **Leitor de tela no PIN e nos erros (#28, #39):** decidido que não.
- **Puxar-para-atualizar (#41):** decidido que não.
- **Chips de contador abaixo de 24 px e remover de 28 px (#39):** ficam para o redesign, junto com o tamanho de alvo do sistema visual.
- **Diálogo de encerrar em Partidas (#42), seletor de deck (#33), painel vazio (#36), iniciais com emoji e plurais (#40), carga de listas (#29):** vão no pacote Painel, Partidas e Coleção.
