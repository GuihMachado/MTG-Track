# Entrada e app inteiro

Pacote da Fase 4 com o que sobrou da entrada e do app inteiro no [backlog](backlog.md), na seção "Situação em 2026-12-07". Os fluxos não mudam: o documento descreve só o que muda neles. Os rascunhos estão em [wireframes-entrada-app.html](wireframes-entrada-app.html).

## Decisões de Guilherme (2026-12-08)
- **As confirmações de apagar e sair ficam como estão (#28).** Continuam no aviso com Confirmar e Cancelar, que some em 10 s.
- **Não há cuidado específico com leitor de tela, nem fora da mesa (#28, #39).** O PIN e os erros continuam como hoje para o leitor de tela.
- **O app instalado não ganha puxar-para-atualizar (#41).**

## Situação (2026-12-08)
Está em produção desde 2026-12-09, com a chave `entradaApp` ligada na virada f73b0cc e conferida no celular. `?entrada=antiga` ainda volta ao caminho antigo neste aparelho, até a chave sair do código. O plano foi removido e pode ser recuperado com `git log --diff-filter=D -- .claude/plan/entrada-app`. Fora da chave, já em produção: o cabeçalho que nasce certo (1) e a carga mais leve (5). As diferenças que sobraram do rascunho estão listadas em "Ficou para decidir", no fim.

## O que muda

### 1. O cabeçalho não pisca na carga (#26)
Em toda carga fria, o cabeçalho aparece e some, e a tela pula 56 px. Nas telas de entrada isso dá um CLS de até 0,14.
- O cabeçalho já nasce certo para a rota da primeira tela, como o fundo do painel já nasce.
- Nada muda depois da primeira navegação.
- A primeira tela supõe que o playgroup não está vazio. Para quem ainda não tem playgroup, o painel ganha um pulo pequeno (CLS 0,06) quando a lista chega. Hoje esse caso é raro.

### 2. O erro da API fica escrito na tela de entrada (#28)
Vale para Entrar, Criar conta, Recuperar PIN e Criar PIN.
- O erro devolvido pela API aparece numa linha logo acima do botão principal, com o mesmo texto que hoje vai ao aviso. Quando a API não responde, a linha mostra o texto de "sem resposta" da tela (ver Textos).
- No Entrar, o PIN recusado (401) diz sempre "E-mail ou PIN inválidos.", com a ajuda do PIN embaixo.
- Quando a API não explica o erro (servidor caído, resposta vazia), a linha ganha a ajuda "Tente de novo em instantes." embaixo, a não ser que o título já peça isso.
- Quando há uma segunda frase de ajuda, ela vem embaixo.
- Nessas telas, o aviso de erro sai.
- A linha some quando a pessoa mexe num campo ou toca no botão de novo.
- Os erros de campo continuam como estão: ao lado do campo, depois que a pessoa passou por ele.
- Não muda: sessão vencida no Criar PIN continua no aviso, porque leva a pessoa de volta ao Entrar.

### 3. Textos (#37, #42)
- A assinatura do Entrar deixa "uso pessoal · sem anúncios" e passa a "grátis · sem anúncios". Sobe de 10 px para 12 px.
- O exemplo do campo Nome na mesa deixa "Machadao" e passa a "Como te chamam na mesa", o mesmo do Perfil.
- O app escreve "E-mail", com hífen, em rótulos e frases. Hoje o Perfil diz "Email" e algumas frases dizem "email".

### 4. Botões respondem ao toque (#27)
- Todo botão do app afunda de leve (para 97%) enquanto o dedo está nele, como as fatias da rosca. Hoje só o mouse vê resposta. "Botão" aqui quer dizer os botões do sistema (as seis variantes) e a pílula escura dos formulários.
- A pílula fixa da Nova partida continua com o afundar próprio, que já existia. A mesa não muda: só o "Concluir" do arranjo de assentos é um botão do sistema.
- Com movimento reduzido, só a cor muda: o botão escurece um pouco.

### 5. As telas de entrada abrem mais rápido (#30)
- **Meta:** LCP abaixo de 2,5 s nas telas de entrada (hoje 3,2 a 3,8 s), medido como na linha de base.
- **Resultado (2026-12-08):** o JavaScript inicial caiu de 1,36 MB para 736 kB, e o não usado na entrada de 105 KiB para 39 KiB. Na Vercel, pelo PageSpeed Insights, o LCP ficou em 0,8 s no Entrar e no Criar conta. O Lighthouse 12 da linha de base não rodou na Vercel, por causa do desafio de segurança dela. Os números estão em [baseline-2026-12.md](baseline-2026-12.md).
- **Como:** tirar da carga inicial o JavaScript que a entrada não usa (hoje 120 KiB).
- Nada muda na tela.

### 6. Sensação de app instalado (#38, #41)
- Com uma folha aberta, o dedo rola só a folha, e a página de trás fica parada. Isso vale para as folhas de emprestar deck, deck rápido, trocar PIN, filtros da coleção, criar playgroup e colar convite. Ao fechar, a página volta para onde estava.
- Segurar o dedo numa linha de partida não seleciona o texto.
- O teclado mostra "Próximo" e "Entrar" (ou "Enviar") nos campos de Entrar, Criar conta e Recuperar PIN. No Entrar: Próximo no e-mail e Ir no PIN. No Criar conta: Próximo no nome e Enviar no e-mail. No Recuperar PIN: Enviar.
- A confirmação de apagar o playgroup não corrige nem põe maiúscula no que a pessoa digita. Isso vale com ou sem a chave, porque não muda nada que se veja.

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
| Recuperar PIN sem resposta | Não foi possível enviar o PIN agora. |
| Ajuda das falhas sem resposta | Tente de novo em instantes. |
| Sem conexão (linha e aviso, com ou sem a chave) | Sem conexão com o servidor. Tente de novo em instantes. |
| Ajuda do e-mail no Criar conta | O PIN chega neste e-mail. |
| Criar PIN sem resposta | Não foi possível criar o PIN agora. |

## Fora deste pacote
- **Confirmações em painel (#28):** decidido que não.
- **Leitor de tela no PIN e nos erros (#28, #39):** decidido que não.
- **Puxar-para-atualizar (#41):** decidido que não.
- **Chips de contador abaixo de 24 px e remover de 28 px (#39):** ficam para o redesign, junto com o tamanho de alvo do sistema visual.
- **Diálogo de encerrar em Partidas (#42), seletor de deck (#33), painel vazio (#36), iniciais com emoji e plurais (#40), carga de listas (#29):** vão no pacote Painel, Partidas e Coleção.

## Decidido por Guilherme no H.2 (2026-12-09)
- **Painel com mesa aberta (R1):** foi corrigido antes da virada. Com a chave ligada, enquanto a lista de partidas não chega, o painel mostra só o esqueleto do herói. Depois entram juntos o cartão, o deck da vez, os números e a lista. O CLS da carga fria do painel foi de 0,225 para 0.
- **Lighthouse na Vercel (R2):** vale o PageSpeed Insights. O desafio de segurança da Vercel continua ligado de propósito.
- **Ajuda no erro sem resposta (R3):** "Tente de novo em instantes." aparece em Criar conta, Recuperar PIN e Criar PIN.
- **"Email" na API (R4):** a API passou a escrever "e-mail" com hífen.
- **Criar conta (R5):** a ajuda do e-mail virou "O PIN chega neste e-mail.". O cadastro não ganha a assinatura.
- **Sem conexão (H.3.1):** o texto virou "Sem conexão com o servidor. Tente de novo em instantes.", na linha e no aviso do app inteiro.
