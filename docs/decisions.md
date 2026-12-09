# Decisões

## 2026-12-07 · Partida encerrada é a que tem closed_at; fechada sem vencedor é descartada das listas
- Decided by: Guilherme (o descarte); Claude (a coluna closed_at)
- Why: "aberta" era winner nulo em API, painel e estatísticas, e fechar sem vencedor precisava de marca própria. closed_at nulo = aberta. Vencedor nulo com closed_at = descartada: some de painel, histórico, estatísticas e ranking, mas a linha fica no banco para o encerramento repetido e o conflito entre celulares, e o GET /match/:id ainda responde.
- Rejected: reaproveitar isFun; coluna status enum; mostrar a sem vencedor no histórico com a marca "fora do ranking"; apagar a linha.
- Rests on: MTG/db/2026-12-07-partida-encerrada.sql; MTG/test/mesa-fechada.test.ts; plano mesa-assento, removido e recuperável por `git log --diff-filter=D -- .claude/plan/mesa-assento`
- Status: active

## 2026-12-07 · Encerrar partida é idempotente
- Decided by: Claude (inferred)
- Why: o encerramento sem rede reenvia o mesmo payload até chegar, e dois celulares podem encerrar a mesma partida. PATCH /finish repetido com o mesmo resultado responde 200; resultado diferente do gravado responde 400 com o resultado gravado.
- Rejected: erro em toda repetição (o reenvio pareceria falha).
- Rests on: MTG/test/mesa-fechada.test.ts; plano mesa-assento (removido)
- Status: active

## 2026-12-07 · Sessão expirada não apaga a mesa aberta nem o encerramento na fila
- Decided by: Claude (inferred); Guilherme (a fila sobrevive ao logout)
- Why: um 401 com mesa aberta ou encerramento na fila só tira a sessão; a mesa fica com match-owner. O login seguinte herda a mesa só se for a mesma conta (outra conta limpa mesa e fila) e volta a /match. O encerramento na fila (finish-pendente) também sobrevive ao "Sair", que avisa que o resultado fica guardado no celular.
- Rejected: limpar tudo no 401 ou no logout (perdia a mesa e o resultado).
- Rests on: src/app/shared/session/session.service.ts; plano mesa-assento (removido)
- Status: active

## 2026-12-07 · Os artefatos de UX moram em MTG-ui/docs/ux/ e o registro de decisões em MTG-ui/docs/decisions.md
- Decided by: Claude (default)
- Why: o plano de playgroups já previa o registro em docs/decisions.md no MTG-ui, e a pasta-mãe não é versionada.
- Rejected: pasta-mãe MTG-track (não é pushada); .claude/plan/ (é de planos, não de artefatos de design).
- Rests on: MTG-ui/.claude/plan/ux-e-redesign/00-roteiro.md

## 2026-12-07 · O app não otimiza engajamento: sem sequências, metas diárias ou métrica de tempo de uso
- Decided by: Claude (default)
- Why: o produto é utilidade de mesa e registro; Streak Manipulation e Variable Ratio Reinforcement são as tentações naturais de um ranking.
- Rejected: medalhas por frequência e "dias seguidos jogando".
- Rests on: MTG-ui/PRODUCT.md, Product Purpose

## 2026-12-07 · Notificação push, se existir, é opt-in por tipo e o pedido de permissão aparece uma vez, no uso
- Decided by: Claude (default)
- Why: evita Permission Harassment e Notification Spam num app que hoje não tem push.
- Rejected: pedir permissão no primeiro acesso.
- Rests on: docs/ux/context-mtg-track.md, Ethical stance

## 2026-12-07 · O e-mail serve só para o PIN
- Decided by: Claude (default)
- Why: é o único uso atual; marketing por e-mail exigiria consentimento separado pela LGPD.
- Rejected: newsletter ou e-mail de reengajamento.
- Rests on: MTG-ui/PRODUCT.md, Operating Context

## 2026-12-07 · O app não tem modelo de receita (sem anúncio, sem plano pago)
- Decided by: Claude (default)
- Why: nada no PRODUCT.md indica monetização; anúncio na mesa quebraria a experiência principal.
- Rejected: —
- Rests on: MTG-ui/PRODUCT.md

## 2026-12-07 · LGPD é a regulação aplicável
- Decided by: Claude (default)
- Why: o app guarda nome, e-mail, ícone e histórico de jogo de pessoas no Brasil.
- Rejected: —
- Rests on: MTG-ui/PRODUCT.md, Operating Context

## 2026-12-07 · Sem prazo de entrega para a UX e o redesign
- Decided by: Claude (default)
- Why: nenhum prazo foi dado; as fases avançam por portão de aprovação, não por data.
- Rejected: —
- Rests on: MTG-ui/.claude/plan/ux-e-redesign/00-roteiro.md

## 2026-12-07 · Artefatos que este projeto vai produzir
- Decided by: Claude (default)
- Why: cada um responde a uma parte do pedido "UX perfeita no celular, padrões empresariais, depois redesign".
- Rejected: localização (o app é só PT-BR); deck de apresentação (ninguém além do dono precisa ser convencido).
- Rests on: MTG-ui/.claude/plan/ux-e-redesign/00-roteiro.md
- Lista: métricas (/measure, "padrões empresariais" pede medição); avaliação e backlog (/evaluate, /include, "UX perfeita"); plano e síntese de teste com usuário (/investigate, régua de 4 de 5); brief da entrada sem convite (/strategize, alcance público); arquitetura de informação (/organize, navegação no celular); jornadas (/journey); inventário de estados (/fortify); guia de voz (/articulate); wireframes (/wireframe, aprovação antes do código); novo DESIGN.md (/impeccable, redesign).

## 2026-12-07 · O app registra eventos anônimos de uso para medir a experiência
- Decided by: Guilherme
- Why: sem medição as métricas de UX ficariam só no teste com usuários, sem acompanhar a melhora depois de publicar.
- Rejected: medir só por teste com usuários.
- Rests on: docs/ux/context-mtg-track.md, Ethical stance

## 2026-12-07 · Os eventos anônimos são gravados pela própria API, numa tabela no PostgreSQL
- Decided by: Claude (default)
- Why: mantém o dado anônimo e dentro do sistema, sem custo e sem terceiro recebendo dado de quem usa o app.
- Rejected: Google Analytics (identifica o aparelho e entrega dado a terceiro); Plausible ou Umami hospedados (custo ou mais um serviço para manter).
- Rests on: docs/ux/context-mtg-track.md, Ethical stance

## 2026-12-07 · Sem teste A/B
- Decided by: Claude (default)
- Why: o volume atual (poucos playgroups) não alcança o tamanho de amostra de nenhum teste útil; as mudanças são lidas antes e depois, com teste com usuário ao lado.
- Rejected: teste A/B por playgroup.
- Rests on: docs/ux/metrics-mtg-track.md, Learning plan

## 2026-12-07 · Os limiares das métricas são metas internas iniciais
- Decided by: Claude (default)
- Why: não há linha de base; os limiares (85% de encerramento, 5% de correção, 90 s de montagem, 50% de ativação, 60% de retenção, SUS 75) são revistos depois da leitura da linha de base.
- Rejected: definir limiares só depois da linha de base (deixaria a Fase 1 sem régua).
- Rests on: docs/ux/metrics-mtg-track.md

## 2026-12-07 · Quem liga Global Privacy Control ou Do Not Track no navegador não é medido
- Decided by: Claude (default)
- Why: é o pedido explícito da pessoa para não ser rastreada; respeitar custa poucos eventos.
- Rejected: medir todo mundo porque os eventos já são anônimos.
- Rests on: docs/ux/context-mtg-track.md, Ethical stance

## 2026-12-07 · O funil de entrada é lido em volume mensal, não pessoa a pessoa
- Decided by: Claude (default)
- Why: o PIN chega por e-mail e a aba muda no meio; ligar os passos exigiria um id que atravessa sessões, o que identificaria o aparelho.
- Rejected: id persistente do aparelho no localStorage.
- Rests on: docs/ux/metrics-mtg-track.md, Funnel analysis

## 2026-12-07 · O diagnóstico da Fase 1 cobre Mesa, Nova partida, Painel e Entrada
- Decided by: Claude (default)
- Why: são as telas da tarefa principal e da chegada; o roteiro manda começar pela Mesa e pela Entrada.
- Rejected: varrer todas as telas no primeiro passe (coleção, proxies, regras, playgroup ficaram só no passe de dados extremos e de acessibilidade por código).
- Rests on: .claude/plan/ux-e-redesign/00-roteiro.md, Fase 1

## 2026-12-07 · O aviso do Lighthouse sobre colar no campo de PIN é falso positivo
- Decided by: Claude (default)
- Why: o campo cancela o evento nativo e cola por conta própria; colar "98 76 54" dá 987654.
- Rejected: trocar o componente do campo de PIN.
- Rests on: docs/ux/baseline-2026-12.md

## 2026-12-07 · O backlog da Fase 1 segue a ordem das 6 ondas
- Decided by: Guilherme
- Why: primeiro a mesa não pode gravar resultado falso nem prender, depois ser lida de qualquer lado, depois acessibilidade, montar e sair, sistema visual e acabamento.
- Rejected: subir montar a mesa ou acessibilidade para a segunda onda.
- Rests on: docs/ux/backlog.md

## 2026-12-07 · Encerrar e dano de comandante passam a ser escolhidos no próprio assento
- Decided by: Guilherme
- Why: a mesa não tem "embaixo"; tocar o assento é apontar, não ler um nome numa roda de lado ou de ponta-cabeça.
- Rejected: girar a rosca e o diálogo para quem tocou; manter tudo em retrato.
- Rests on: .impeccable/critique/2026-12-07T05-13-28Z__src-app-pages-match.md, F1 e F4

## 2026-12-07 · A rodada 1 é um teste presencial em duas partes: uma partida real observada e sessões individuais
- Decided by: Claude (default)
- Why: as perguntas da mesa só aparecem com quatro pessoas, cartas na mão e quatro ângulos de leitura; montar a mesa e entrar sem convite precisam de tempo medido de uma pessoa só.
- Rejected: teste remoto (perde o ambiente da mesa); só entrevistas (o backlog já tem hipóteses para testar); teste não moderado (não há protótipo estável para isso).
- Rests on: docs/ux/backlog.md; docs/ux/context-mtg-track.md, Users

## 2026-12-07 · O moderador da rodada 1 é o próprio desenvolvedor, e o roteiro compensa isso
- Decided by: Claude (default)
- Why: não há outra pessoa para conduzir; a abertura diz que o teste é do app, o moderador não ajuda durante as tarefas e um observador separado dá a segunda nota de gravidade.
- Rejected: adiar até haver um moderador neutro.
- Rests on: docs/ux/plano-teste-r1.md, Logística

## 2026-12-07 · Acessibilidade com leitor de tela fica fora da rodada 1
- Decided by: Claude (default)
- Why: nenhum participante disponível usa leitor de tela; os itens 11 a 15 do backlog pedem uma sessão própria.
- Rejected: simular leitor de tela com participantes que não o usam no dia a dia.
- Rests on: docs/ux/backlog.md, Onda 3

## 2026-12-07 · O backlog muda com a rodada 1: vencedor marcado e modo de contador viram críticos, dano de comandante sobe para a onda 1, montar a mesa desce para menor
- Decided by: Claude (default)
- Why: na partida de 5 jogadores, o grupo confirmou o vencedor marcado sem conferir, marcou outro contador achando que era veneno e travou no dano de comandante nas quatro frentes; a mesa de 5 foi montada sem problema.
- Rejected: manter a ordem da Fase 1 sem os achados.
- Rests on: docs/ux/pesquisa-r1.md

## 2026-12-07 · O assento passa a se identificar pelo comandante
- Decided by: Claude (default), a partir da sugestão do grupo no teste
- Why: com 5 assentos o nome do jogador some a distância, e a arte do comandante, o ponto elogiado, já é o que cada um reconhece como o seu lugar.
- Rejected: só aumentar o nome do jogador.
- Rests on: docs/ux/pesquisa-r1.md, "A mesa não se lê a partir do lugar de cada jogador"

## 2026-12-07 · O brief da Fase 2 é a mesa centrada no assento, e a acessibilidade da onda 3 entra junto
- Decided by: Claude (default)
- Why: o teste mostrou o atrito dentro da partida, não na entrada; refazer os comandos do assento sem alternativa a gesto e sem anúncio ao leitor de tela criaria a dívida de novo.
- Rejected: brief da entrada sem convite (funcionou no teste); deixar a onda 3 para depois da Fase 4.
- Rests on: docs/ux/pesquisa-r1.md; docs/ux/brief-mesa-assento.md

## 2026-12-07 · Partida fechada sem vencedor fica no histórico, fora do ranking
- Decided by: Guilherme
- Why: o histórico guarda o que a mesa jogou; o ranking só conta partidas com vencedor escolhido.
- Rejected: apagar a partida do histórico.
- Rests on: docs/ux/brief-mesa-assento.md

## 2026-12-07 · Qualquer pessoa à mesa encerra ou fecha a partida sem vencedor
- Decided by: Guilherme
- Why: o celular é compartilhado, e quem montou a mesa pode estar longe dele.
- Rejected: só a conta que iniciou a partida.
- Rests on: docs/ux/context-mtg-track.md, Users

## 2026-12-07 · No assento, o deslize de lado passa pelos comandantes da mesa e o deslize na direção do jogador passa pelos contadores
- Decided by: Guilherme
- Why: o dano de comandante vira um modo do assento atingido. Cada toque soma o dano daquele comandante e tira a mesma quantidade da vida, no mesmo gesto. Os contadores ficam no eixo que já usam.
- Rejected: dano de comandante na rosca; um passo separado para descontar a vida.
- Rests on: docs/ux/journey-mesa-assento.md; docs/ux/pesquisa-r1.md

## 2026-12-07 · Modo de contador ou de comandante volta para vida após 8 s sem toque; a variação fica 6 s e se desfaz com um toque
- Decided by: Claude (default)
- Why: no teste, a variação sumia antes de ser lida e um modo esquecido aberto levou ao veneno no contador errado.
- Rejected: modo que só fecha por gesto; manter a variação em 2,5 s.
- Rests on: docs/ux/pesquisa-r1.md

## 2026-12-07 · Encerrar não traz vencedor marcado: a mesa escurece e o vencedor é o assento tocado, com confirmação dentro dele
- Decided by: Claude (default), a partir do brief
- Why: no teste, o grupo confirmou o vencedor pré-marcado sem conferir.
- Rejected: lista de jogadores com o de maior vida já marcado.
- Rests on: docs/ux/journey-mesa-assento.md; docs/ux/pesquisa-r1.md

## 2026-12-07 · A mesa nunca apaga o que está no celular por falta de rede, e o encerramento sem rede fica guardado e sai quando ela volta
- Decided by: Claude (default)
- Why: hoje, abrir a mesa sem rede apaga a mesa do celular e manda para Nova partida, e encerrar sem rede só mostra um erro; a mesa é jogada em lugares com sinal ruim.
- Rejected: exigir rede para abrir e encerrar; mostrar um aviso permanente de sem rede sobre os assentos.
- Rests on: docs/ux/states-mesa-assento.md; src/app/pages/match/match.ts (ngOnInit, confirmFinish)

## 2026-12-07 · O botão do meio da mesa se chama "centro da mesa", e "Recomeçar" passa a ser recomeçar a partida
- Decided by: Claude (default)
- Why: "Moeda" já é uma opção do Dado, e "Recomeçar" hoje volta só o turno, o que colidiria com a fatia nova que volta todos à vida inicial; a opção do Turno passa a "Turno 1".
- Rejected: chamar o botão de moeda; manter "Vidas" para recomeçar.
- Rests on: docs/ux/copy-mesa-assento.md; src/app/pages/match/radial-menu/radial-menu.ts

## 2026-12-07 · A mesa é desenhada para o celular na horizontal, com os assentos deitados
- Decided by: Guilherme
- Why: a mesa usa o celular sempre deitado. Assim cada assento fica mais largo que alto, e as setas dos comandantes cabem nas laterais, no mesmo sentido do deslize de lado.
- Rejected: rascunhos com o celular em pé.
- Rests on: docs/ux/wireframes-mesa-assento.html; docs/ux/journey-mesa-assento.md

## 2026-12-07 · O assento não mostra setas nem nomes de outros comandantes ou contadores
- Decided by: Guilherme
- Why: o assento mostra só o próprio comandante, o jogador e a vida; os modos de contador e de dano de comandante se abrem pelo deslize.
- Rejected: setas laterais com o comandante vizinho e borda com o nome do contador seguinte.
- Rests on: docs/ux/wireframes-mesa-assento.html; docs/ux/journey-mesa-assento.md

## 2026-12-07 · A arte do comandante é o fundo do assento
- Decided by: Guilherme
- Why: a arte identifica o lugar de longe sem ocupar espaço ao lado do nome, e continua presente na mesa de 6.
- Rejected: arte em miniatura ao lado do nome do comandante.
- Rests on: docs/ux/wireframes-mesa-assento.html; docs/ux/journey-mesa-assento.md

## 2026-12-07 · O modo de dano de comandante mostra a arte do comandante de origem no fundo, o nome dele e de quem o joga, o dano total e os botões − e +
- Decided by: Guilherme
- Why: o nome e o dono do comandante dizem de onde vem o dano; o número grande se lê de longe, e − e + deixam corrigir o dano. A variação mostra quanto foi causado ou curado.
- Rejected: "6 / 21" e a vida dentro do modo.
- Rests on: docs/ux/wireframes-mesa-assento.html; docs/ux/journey-mesa-assento.md

## 2026-12-07 · Os rascunhos da mesa centrada no assento estão aprovados para virar código
- Decided by: Guilherme
- Why: o portão da Fase 3 exige o aval dos rascunhos clicáveis antes do código.
- Rejected: —
- Rests on: docs/ux/wireframes-mesa-assento.html; docs/ux/journey-mesa-assento.md; docs/ux/states-mesa-assento.md; docs/ux/copy-mesa-assento.md

## 2026-12-04 · Dado de jogo pertence ao playgroup; dado de cartas pertence à pessoa
- Decided by: Guilherme
- Why: é o problema que originou os playgroups (RN-001, RN-002). Partida, ranking, estatística e Regras da Casa só são visíveis aos membros atuais, e isso vale no servidor; decks e coleção são da pessoa. Feature nova que crie dado declara de que lado fica.
- Rejected: tudo separado por playgroup (duplica cadastro); decks 100% privados (mata o empréstimo na mesa).
- Rests on: plano playgroups, removido e recuperável por `git log --diff-filter=D -- .claude/plan/playgroups`
- Status: active

## 2026-12-04 · Feature de várias fases sobe na master atrás de uma chave desligada
- Decided by: Guilherme
- Why: push na master publica em produção. A chave evita meia feature visível, a feature só vale depois de uma virada explícita, e reverter é desligar a chave, sem deploy.
- Rejected: commit por fase com push só no fim; cada fase no ar ao pousar.
- Rests on: plano playgroups; MTG/README.md, seção "Virada para playgroups"
- Status: active

## 2026-12-07 · Uma mesa aberta não impede começar outra partida; o painel só avisa e oferece a volta
- Decided by: Guilherme
- Why: a mesa aberta precisa ficar à vista sem travar quem quer começar outra. Um cartão "Mesa aberta" no topo do painel, com Voltar à mesa, substitui o "Voltar" âmbar da lista.
- Rejected: trocar a ação principal por "Voltar à mesa" e perguntar antes de começar outra (uma mesa aberta por vez).
- Rests on: docs/ux/journey-montar-mesa.md
- Status: active

## 2026-12-07 · A Nova partida começa com o dono no assento 1 e oferece repetir a última mesa num toque
- Decided by: Guilherme
- Why: o grupo joga quase sempre com as mesmas pessoas. Repetir a última mesa (jogadores, decks e vida) leva a mesa de 4 de uns 12 toques para 3.
- Rejected: só pôr o dono no assento 1; deixar a montagem como está.
- Rests on: docs/ux/journey-montar-mesa.md
- Status: active

## 2026-12-07 · Os rascunhos de montar a mesa e voltar a ela estão aprovados para virar código
- Decided by: Guilherme
- Why: o portão da Fase 3 exige o aval dos rascunhos clicáveis antes do código.
- Rejected: —
- Rests on: docs/ux/wireframes-montar-mesa.html; docs/ux/journey-montar-mesa.md; docs/ux/states-montar-mesa.md; docs/ux/copy-montar-mesa.md

## 2026-12-07 · O assento 1 da Nova partida mostra o nome do dono, e a Nova partida não tem faixa de mesa aberta
- Decided by: Guilherme
- Why: o nome é o mesmo que a mesa mostra; o cartão do painel já avisa da mesa aberta.
- Rejected: "Você" no assento 1; faixa "Você tem uma mesa aberta" no topo da Nova partida.
- Rests on: docs/ux/copy-montar-mesa.md

## 2026-12-07 · A Nova partida repõe a última mesa por um único botão, "Reutilizar mesa anterior"
- Decided by: Guilherme
- Why: o botão basta para trazer de volta jogadores, decks, ordem e vida da última partida; a prévia com as linhas da mesa pesava a tela. As marcas de quem saiu e o Desfazer continuam.
- Rejected: cartão "Mesma mesa da última vez" com os comandantes, os jogadores e a vida (rascunho aprovado antes).
- Rests on: src/app/pages/new-match/new-match.html; src/app/pages/new-match/last-table.ts; docs/ux/copy-montar-mesa.md
- Status: active

## 2026-12-08 · A mesa não mostra de quem é a vez
- Decided by: Guilherme
- Why: o grupo controla a vez de cabeça; a mesa continua só com o número do turno.
- Rejected: assento da vez aceso, passando no sentido horário; nome de quem joga no centro.
- Rests on: docs/ux/mesa-leitura.md
- Status: active

## 2026-12-08 · Os gestos da mesa são ensinados só por uma opção "Gestos" no menu da mesa
- Decided by: Guilherme
- Why: nada aparece sozinho na mesa; quem quiser aprender abre o painel pelo menu.
- Rejected: camada de dica na primeira mesa; dicas que aparecem durante o uso.
- Rests on: docs/ux/mesa-leitura.md
- Status: active

## 2026-12-08 · A rosca e os painéis do centro não viram para quem tocou
- Decided by: Guilherme
- Why: o app não tem como saber quem tocou no centro da mesa.
- Rejected: orientar a rosca pelo assento mais perto do dedo.
- Rests on: docs/ux/mesa-leitura.md
- Status: active

## 2026-12-08 · A mesa não ganha anúncios para leitor de tela
- Decided by: Guilherme
- Why: decisão de escopo; o resultado do dado, a troca de turno e quem saiu não são anunciados.
- Rejected: anunciar dado, turno e "fora" na região viva da mesa (#11, #12).
- Rests on: docs/ux/mesa-leitura.md
- Status: active

## 2026-12-08 · O pacote "Mesa: leitura e acessibilidade" está aprovado para virar código
- Decided by: Guilherme
- Why: o portão da Fase 3 exige o aval do desenho e dos rascunhos antes do código. Entram seis mudanças: Cor na ordem dos lugares, texto legível, foco pelo teclado, resposta ao toque, a fatia Gestos e Salvar "a cada 10 min".
- Rejected: —
- Rests on: docs/ux/mesa-leitura.md; docs/ux/wireframes-mesa-leitura.html
- Status: active

## 2026-12-08 · O anel de foco da mesa segue a última entrada (teclado), não o tipo de ponteiro
- Decided by: Claude (inferred), promovida no H.5 do plano mesa-leitura
- Why: segurar o dedo no Android casa :focus-visible, e por isso o anel tinha sido escondido em telas de toque, o que também o escondia de quem usa teclado no celular ou tablet. O atributo data-input="keyboard" no <html> liga num keydown de navegação (Tab, setas, Enter, Espaço) e desliga num pointerdown.
- Rejected: só :focus-visible (o anel volta no toque longo); @media (pointer: fine) (sem anel no tablet com teclado).
- Rests on: src/app/pages/match/input-modality.ts; plano mesa-leitura (removido depois da virada; recuperável por `git log --diff-filter=D -- .claude/plan/mesa-leitura`)
- Status: active

## 2026-12-08 · Nada na mesa mostra o contorno quadrado de foco do navegador
- Decided by: Guilherme
- Why: "esses quadrados nos botões são extremamente abominados". O Chrome desenha o retângulo da caixa de um path/g de SVG focado mesmo fora de :focus-visible. Fatias e centro da rosca e a moeda zeram outline em :focus; o anel do teclado é traço (stroke) de 2,5.
- Rejected: contorno padrão do navegador em qualquer estado.
- Rests on: radial-menu.css; table-hub.css; plano mesa-leitura (removido depois da virada; recuperável por `git log --diff-filter=D -- .claude/plan/mesa-leitura`)
- Status: active

## 2026-12-08 · A mesa só vale com o celular em pé
- Decided by: Guilherme
- Why: no H.1, a mesa em paisagem com as placas de lado foi rejeitada ("esse layout deve ser abominado"). O layout é o original, com cada placa na horizontal para quem senta ali; prints e medidas se fazem em 375x812.
- Rejected: paisagem com placas de lado.
- Rests on: plano mesa-leitura (removido depois da virada; recuperável por `git log --diff-filter=D -- .claude/plan/mesa-leitura`)
- Status: active

## 2026-12-08 · O assento não tem selo "+N": todos os contadores aparecem
- Decided by: Guilherme
- Why: no H.3.2 a primeira resposta foi o "+N" abrir a vista de contadores; depois: "na vdd não deve ter esse +N". Os selos quebram em linhas.
- Rejected: "+N" só informativo; "+N" que abre os contadores; selos escondidos.
- Rests on: src/app/pages/match/life-grid/seat-leitura.css; plano mesa-leitura (removido depois da virada; recuperável por `git log --diff-filter=D -- .claude/plan/mesa-leitura`)
- Status: active

## 2026-12-08 · Salvar fica sem apoio antes do primeiro salvamento
- Decided by: Guilherme
- Why: "a cada 10 min" prometia um salvamento periódico, mas o automático só sai se a mesa mudou. Resposta no H.3.1: "somente remova o texto". Substitui o "a cada 10 min" do pacote aprovado.
- Rejected: manter o texto; reescrever ("sozinha, a cada 10 min se mudar").
- Rests on: src/app/pages/match/radial-menu/radial-menu.ts; plano mesa-leitura (removido depois da virada; recuperável por `git log --diff-filter=D -- .claude/plan/mesa-leitura`)
- Status: active

## 2026-12-08 · A mesa antiga saiu do código, com a chave mesaAssento
- Decided by: Guilherme ("remova a chave mesaAssento e a mesa antiga também")
- Why: a mesa centrada no assento está em produção desde 2026-12-07 e aprovada; manter as duas mesas dobrava template, CSS e testes. Saíram o diálogo antigo de encerrar, a rosca antiga (vida inicial, dano de comandante pela rosca), as zonas de toque −/+, os chips de comandante e os helpers que só a mesa antiga usava. `?mesa=` e `localStorage['mesa-assento']` não fazem mais nada.
- Rejected: deixar a chave desligada como volta de emergência (a volta agora é reverter o commit).
- Rests on: src/app/pages/match/ (match.ts, life-grid/, radial-menu/); src/environments/
- Status: active

## 2026-12-08 · Confirmações de apagar e sair continuam no aviso de 10 s
- Decided by: Guilherme
- Why: decisão de escopo do pacote Entrada e app inteiro; o aviso com Confirmar e Cancelar fica como está.
- Rejected: painel no centro que espera a escolha; aviso sem prazo (#28, parte das confirmações).
- Rests on: src/app/shared/notification/notification.service.ts (confirm)
- Status: active

## 2026-12-08 · O app não ganha cuidado específico com leitor de tela, nem fora da mesa
- Decided by: Guilherme
- Why: decisão de escopo; vale para o app inteiro, como já valia para a mesa.
- Rejected: PIN oculto também para o leitor de tela e erros anunciados na entrada (#28, #39).
- Rests on: docs/decisions.md ("A mesa não ganha anúncios para leitor de tela")
- Status: active

## 2026-12-08 · O app instalado não ganha puxar-para-atualizar
- Decided by: Guilherme
- Why: as listas já recarregam ao voltar para a tela; se fizer falta, o gesto entra no redesign.
- Rejected: puxar para baixo recarregar Painel, Partidas e Coleção (#41).
- Status: active

## 2026-12-08 · O pacote "Entrada e app inteiro" está aprovado para virar código
- Decided by: Guilherme
- Why: o portão da Fase 3 exige o aval do desenho e dos rascunhos antes do código. Entram seis mudanças: cabeçalho sem piscar, erro da API escrito na tela de entrada, textos ("grátis · sem anúncios", "Como te chamam na mesa", "E-mail"), botões que afundam no toque, entrada mais rápida e sensação de app instalado.
- Rejected: —
- Rests on: docs/ux/entrada-app.md; docs/ux/wireframes-entrada-app.html
- Status: active

## 2026-12-09 · Sem conexão, o app diz "Sem conexão com o servidor. Tente de novo em instantes."
- Decided by: Guilherme
- Why: H.3.1 do pacote Entrada e app inteiro. O texto antigo ("Servidor fora do ar. Verifique se a API está rodando.") era de desenvolvedor e passou a ficar escrito na tela de entrada. O texto novo vale para a linha de erro e para o aviso do app inteiro.
- Rejected: manter o texto antigo.
- Rests on: src/app/shared/notification/notification.service.ts (STATUS_MESSAGES)
- Status: active

## 2026-12-09 · Erro sem explicação da API ganha "Tente de novo em instantes." na entrada
- Decided by: Guilherme
- Why: R3 do pacote Entrada e app inteiro. Vale em Criar conta, Recuperar PIN e Criar PIN quando a API não explica a falha e o título ainda não pede para tentar de novo.
- Rejected: título sozinho; ajuda só no Criar conta.
- Rests on: src/app/shared/notification/notification.service.ts (inlineError)
- Status: active

## 2026-12-09 · O painel espera a lista de partidas antes de desenhar
- Decided by: Guilherme
- Why: R1 do pacote Entrada e app inteiro, corrigido antes da virada. Enquanto não se sabe se há "Mesa aberta", só o esqueleto do herói aparece, e o cartão não empurra a tela (CLS da carga fria de 0,225 para 0).
- Rejected: deixar para o pacote Painel, Partidas e Coleção.
- Rests on: src/app/pages/dashboard/dashboard.ts (holdForTables)
- Status: active

## 2026-12-09 · "e-mail" com hífen também nas mensagens da API
- Decided by: Guilherme
- Why: R4 do pacote Entrada e app inteiro. As mensagens da API chegam à linha de erro da entrada.
- Rejected: aceitar "Email" vindo da API.
- Rests on: MTG/src/services/auth-service.ts; MTG/src/repositories/user-repository.ts; MTG/src/services/mail-service.ts
- Status: active

## 2026-12-09 · O Criar conta fica sem a assinatura, e a ajuda do e-mail vira "O PIN chega neste e-mail."
- Decided by: Guilherme
- Why: R5 do pacote Entrada e app inteiro. A assinatura "grátis · sem anúncios" fica só no Entrar.
- Rejected: assinatura também no rodapé do cadastro.
- Status: active

## 2026-12-09 · O pacote "Entrada e app inteiro" está em produção
- Decided by: Guilherme
- Why: aprovou os prints (H.1) e a virada (H.4). A chave `entradaApp` foi ligada em f73b0cc e removida do código no mesmo dia.
- Rests on: src/environments/environment.prod.ts
- Status: active

## 2026-12-09 · Partidas cresce por um botão "Mostrar mais", 20 de cada vez, com os filtros na API
- Decided by: Guilherme
- Why: a lista abre rápido mesmo com o histórico grande, sem pulos, e os filtros continuam valendo para o histórico inteiro.
- Rejected: rolagem infinita (rodapé inalcançável e posição perdida ao voltar do detalhe); filtros só sobre o que já foi carregado.
- Rests on: docs/ux/painel-partidas-colecao.md
- Status: active

## 2026-12-09 · Painel de quem ainda não terminou partida mostra traço e uma frase, sem esconder as métricas
- Decided by: Guilherme
- Why: 0% e "0V · 0D" parecem resultado ruim; o traço diz que ainda não há resultado e o painel não muda de forma depois da primeira partida.
- Rejected: esconder as métricas até a primeira partida encerrada.
- Rests on: docs/ux/painel-partidas-colecao.md
- Status: active

## 2026-12-09 · O pacote "Painel, Partidas e Coleção" está aprovado para virar código
- Decided by: Guilherme
- Why: o portão da Fase 3 exige o aval do desenho e dos rascunhos antes do código. Entram cinco mudanças: listas que baixam só o que mostram (Partidas com "Mostrar mais"), Painel sem partida com "—", plural e iniciais, seletor de deck e linha de partida, e o Encerrar partida em Partidas.
- Rejected: —
- Rests on: docs/ux/painel-partidas-colecao.md; docs/ux/wireframes-painel-partidas-colecao.html
- Status: active

## 2026-12-09 · O histórico da pessoa aceita página e filtros, e continua respondendo uma lista
- Decided by: Claude (inferred)
- Why:
  - `GET /match/user/:userId` ganhou parâmetros novos:
    - `?offset`: inteiro ≥ 0; inválido vale 0.
    - `?result=wins|losses|fun|open`: do ponto de vista de `:userId`; inválido é ignorado.
    - `?commander=<nome>`: comparado sem acento, sem caixa e sem espaços nas pontas.
  - O `?limit` (1–50) continua igual. Sem parâmetros, a resposta é a de antes, ordenada por id decrescente.
  - Partidas pede 21 para mostrar 20: a 21ª só indica que há mais.
  - O filtro de comandante roda no Node, porque a normalização é a mesma do `deckKey` do front. `offset` e `limit` valem depois desse filtro.
- Rejected:
  - Responder `{ items, total }`: quebraria quem lê a lista.
  - Filtrar o comandante em SQL com `unaccent`: exige uma extensão no banco de produção.
- Rests on: MTG/src/services/match-service.ts; MTG/test/historico-pagina.test.ts; MTG/README.md
- Status: active

## 2026-12-09 · Só o que muda a tela fica atrás da chave painelPartidas
- Decided by: Claude (inferred)
- Why:
  - Atrás da chave ficam Partidas com "Mostrar mais", o Painel vazio, o placar por extenso, o seletor de deck, a linha de partida e o Encerrar.
  - Ficam fora da chave e sobem a cada push:
    - a API, que é compatível com a versão anterior;
    - o Painel pedindo só o que mostra, com a mesma tela;
    - a grade da Coleção por lotes;
    - o plural e as iniciais com emoji;
    - o diálogo de encerrar, que passou a caber em 375 px.
  - Os itens de fora da chave são defeitos ou ganhos que a pessoa não vê.
- Rejected: pôr tudo atrás da chave, o que manteria os defeitos em produção até a virada.
- Rests on: src/app/shared/painel-partidas.flag.ts; docs/ux/painel-partidas-colecao.md
- Status: active

## 2026-12-09 · O placar do Deck da vez conta pelo deck, não pelo nome do comandante
- Decided by: Guilherme (H.3 do plano painel-partidas)
- Why:
  - Cada deck tem o seu placar, mesmo quando dois decks têm o mesmo comandante.
  - A partida guarda um retrato com o nome do comandante e, desde o "Deck na mesa", o `deck_id` do assento. O placar usa o `deck_id`.
  - Partidas sem vínculo ficam fora: as anteriores a 2026-09 e as de decks apagados. Se o Deck da vez não tem vínculo, ele aparece sem placar.
  - O Painel pode não bater com as Estatísticas, que somam por comandante.
  - Mudança atrás da chave `painelPartidas`. A API ganhou `?deck=<uuid>` no histórico e `deckId` em `recent-decks`.
- Rejected:
  - Comparar pelo nome normalizado, como as Estatísticas.
  - Deixar no backlog.
- Rests on: MTG/test/historico-deck.test.ts; src/app/shared/match-status.ts (deckRecord); src/app/pages/dashboard/dashboard.ts
- Status: active

## 2026-12-09 · Encerrar em Partidas volta às 20 mais recentes, e a Sequência tem teto de 50
- Decided by: Guilherme (H.3 do plano painel-partidas)
- Why:
  - A partida recém-encerrada aparece no topo da lista.
  - Mais de 50 vitórias seguidas é raríssimo num grupo de Commander, e a API entrega no máximo 50 por pedido.
- Rejected:
  - Recarregar o mesmo tamanho de lista que estava aberto.
  - Mostrar "50+".
  - Contar a Sequência sem teto.
- Rests on: src/app/pages/matches/matches.ts; src/app/pages/dashboard/dashboard.ts (resolveStreak)
- Status: active

## 2026-12-09 · O pacote "Painel, Partidas e Coleção" está em produção
- Decided by: Guilherme
- Why:
  - A chave `painelPartidas` foi ligada em `environment.prod.ts` pelo PR #13 (merge afe150c), depois de Guilherme confirmar que a API (6aca96a e 7c0f9b3) estava Live no Render.
  - O bundle da Vercel foi conferido com a chave ligada.
- Rejected: —
- Rests on: docs/ux/painel-partidas-colecao.md; .claude/plan/painel-partidas/pr/h1-rollup.md
- Status: active

## 2026-12-09 · A validação da Fase 4 pula a segunda rodada de teste com usuários
- Decided by: Guilherme
- Why: decisão de Guilherme. A validação fica com o `/evaluate` nas mesmas telas e o `/measure` contra a linha de base.
- Rejected: repetir as tarefas-chave com usuários antes do redesign.
- Rests on: .claude/plan/ux-e-redesign/00-roteiro.md (Fase 4)
- Status: active
