# Métricas de UX do MTG Track

## Measurement framework (GSM map)

Fontes: **Banco** é o dado que o produto já guarda (partidas, playgroups, membros); **Evento** é a medição anônima nova, sem nome, e-mail, id de usuário, IP guardado ou impressão digital do aparelho [context-mtg-track.md, Ethical stance]. Um evento carrega só o nome, o padrão da rota (`/matchs/:id`, nunca o id), o momento, props curtas (número, booleano ou texto de até 40 caracteres) e um id aleatório da aba, que morre quando a aba fecha. Na mesa, o assento vai como posição (0, 1, 2…), não como quem está nele. Navegador com Global Privacy Control ou Do Not Track ligado não envia nada.

Todo limiar só é lido com o mínimo de casos indicado; abaixo dele, o período é somado ao seguinte.

### 1. A partida chega ao fim

- **Goal:** a mesa vai do primeiro ao último turno sem perder a partida por recarga, rede ou troca de aparelho.
- **Signal:** partidas abertas terminam encerradas, e toda mesa que precisou ser restaurada voltou inteira.
- **Metrics:**
  - Taxa de encerramento = partidas encerradas ÷ partidas iniciadas há mais de 24 h. Banco, semanal. Limiar: ≥ 85%, com no mínimo 20 partidas no período.
  - Mesas perdidas = eventos `mesa_restaurada` com `origem = falhou`. Evento, semanal. Limiar: 0.
  - Mesas abandonadas = partidas sem encerramento cujo `tableSavedAt` (ou início) passou de 24 h. Banco, semanal. Sem limiar; é lido junto da taxa de encerramento.
  - Salvamentos com erro = `mesa_salva` com `resultado = erro` ÷ todos os `mesa_salva`. Evento, semanal. Limiar: ≤ 1%.
- **Paired user metric:** pontuação SUS nas rodadas de teste com usuário. Piso: 75.

### 2. O toque certo na mesa

- **Goal:** quem ajusta a vida ajusta o assento certo, na quantidade certa, na primeira vez.
- **Signal:** poucos ajustes são desfeitos logo depois de feitos.
- **Metrics:**
  - Taxa de correção = ajustes com sinal oposto no mesmo assento e na mesma aba em até 3 s depois de outro ÷ total de ajustes. Evento `vida_ajustada` (assento, delta, jogadores). Semanal. Limiar: ≤ 5%, com no mínimo 500 ajustes.
  - Eliminações acidentais = `jogador_revivido` em até 30 s depois de `jogador_eliminado` no mesmo assento e aba ÷ `jogador_eliminado`. Evento. Mensal. Limiar: ≤ 2%.
- **Paired user metric:** ajustes por partida de 4 jogadores (mediana). Não pode cair mais de 20% em relação à linha de base: uma queda indica que a mesa voltou a anotar fora do app.

### 3. Montar a mesa sem atraso

- **Goal:** um grupo começa a jogar logo depois de decidir jogar.
- **Signal:** a montagem é rápida e quase nunca é abandonada.
- **Metrics:**
  - Tempo de montagem = mediana de `montagem_iniciada` → `partida_iniciada`, para mesas de 4. Evento. Quinzenal. Limiar: ≤ 90 s, com no mínimo 15 montagens.
  - Abandono da montagem = `montagem_iniciada` sem `partida_iniciada` na mesma sessão de aba ÷ `montagem_iniciada`. Evento. Quinzenal. Limiar: ≤ 15%.
- **Paired user metric:** assentos com comandante escolhido ÷ assentos. Banco. Piso: 90%. Uma montagem mais rápida conseguida pulando o comandante empobrece o histórico.

### 4. Uma mesa nova entra sozinha

- **Goal:** um grupo que chegou sem convite encerra a primeira partida sem ajuda.
- **Signal:** playgroups criados por quem não foi convidado chegam à primeira partida encerrada.
- **Metric:** ativação = playgroups criados por conta nova sem convite que têm uma partida encerrada em até 7 dias ÷ esses playgroups. Banco. Mensal. Limiar: ≥ 50%, com no mínimo 10 playgroups no período. Os passos estão no funil abaixo.
- **Paired user metric:** `pin_temporario_pedido` ÷ `cadastro_concluido` no mesmo mês. Evento. Teto: 10%. Acima disso, o PIN está virando barreira de entrada.

### 5. Achar o resultado depois

- **Goal:** quem volta ao app depois da partida acha o resultado, o ranking ou o próprio deck em poucos toques.
- **Signal:** a tela de destino é alcançada direto, sem idas e voltas.
- **Metrics:**
  - Toques até o destino = mediana de navegações entre a abertura do app e a primeira visita a `/matchs/:id`, `/ranking` ou `/estatisticas`. Evento `tela_vista`. Mensal. Limiar: ≤ 2.
  - Ida e volta = sessões de aba com a sequência A → B → A em até 5 s ÷ sessões de aba. Evento `tela_vista`. Mensal. Limiar: ≤ 10%.
  - Busca sem resultado = `busca_carta` com 0 resultados ÷ `busca_carta`. Evento. Mensal. Limiar: ≤ 10%.
- **Paired user metric:** taxa de conclusão da tarefa "achar quem venceu a última partida" no teste com usuário. Piso: 5 de 5.

### 6. A mesa volta na semana seguinte

- **Goal:** os grupos continuam usando o app semana após semana.
- **Signal:** playgroups com partida encerrada voltam a encerrar outra.
- **Metrics:**
  - Playgroups ativos = playgroups com ao menos uma partida encerrada na semana. Banco. Semanal. Sem limiar; é a tendência.
  - Retenção de playgroup = playgroups com partida encerrada nas semanas 1 e 4 depois da primeira ÷ playgroups com primeira partida no período. Banco. Mensal. Limiar: ≥ 60%, com no mínimo 10 playgroups.
- **Paired user metric:** SUS (o mesmo do item 1). Retenção subindo com SUS caindo indica dependência, não valor.

### 7. Rápido no celular

- **Goal:** o app responde no celular médio, na rede da mesa.
- **Signal:** os Web Vitals de campo ficam dentro da meta.
- **Metrics:**
  - LCP p75 < 2,5 s, INP p75 < 200 ms e CLS p75 < 0,1, por rota. Evento `web_vital` (nome, valor, rota, tipo de conexão). Semanal. Mínimo de 100 amostras por rota.
  - Erros vistos = eventos `erro_mostrado` (rota, código, sem texto livre) ÷ sessões de aba. Semanal. Limiar: ≤ 3%.
- **Paired user metric:** taxa de encerramento do item 1. Uma otimização que quebra o salvamento da mesa falha mesmo com os números de velocidade bons.

### O que nunca vira meta

Tempo de uso, sessões por dia, frequência de abertura e qualquer contagem de dias seguidos. Nenhum desses entra em painel como objetivo.

## Funnel analysis

Entrada sem convite. Os passos 1 a 6 são contados por evento, em volume mensal (a aba muda entre o cadastro e o PIN, que chega por e-mail, então os passos não se ligam um a um). Os passos 7 e 8 vêm do Banco, pelo playgroup criado.

| Passo | O que o marca |
|---|---|
| 1. Chega ao login | `tela_vista` em `/` |
| 2. Começa o cadastro | `tela_vista` em `/register` |
| 3. Conclui o cadastro | `cadastro_concluido` |
| 4. Cria o PIN | `pin_criado` |
| 5. Cria o playgroup | `playgroup_criado` |
| 6. Compartilha o convite | `convite_compartilhado` |
| 7. Primeira partida iniciada | primeira linha de `matches` do playgroup (Banco) |
| 8. Primeira partida encerrada | primeira partida com vencedor do playgroup (Banco) |

Segmentos: celular e desktop; app instalado e navegador.

## Learning plan

| Quando | O que se lê | Quem lê | O que cada resultado decide |
|---|---|---|---|
| **Linha de base:** duas semanas depois de a medição entrar em produção, antes de qualquer mudança da Fase 4 | todas as cadeias | Guilherme | os números viram a linha de base; cadeia abaixo do limiar entra no backlog da Fase 1 como achado |
| **Depois da Fase 4:** duas semanas depois da virada da UX | cadeias 1, 2, 3 e 5, mais SUS da 2ª rodada de teste | Guilherme | todas no limiar: a Etapa 2 começa. Alguma pior que a linha de base: a mudança responsável volta para correção antes do redesign |
| **Depois da Fase 6:** duas semanas depois da virada do redesign | todas as cadeias | Guilherme | alguma pior que a leitura da Fase 4: o redesign quebrou uma tarefa e a tela responsável volta para ajuste |
| **Todo mês, a partir daí** | cadeias 4 e 6 | Guilherme | ativação abaixo de 50% por dois meses seguidos reabre o brief da entrada sem convite (`/strategize`) |
