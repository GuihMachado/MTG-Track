# MTG Track: UX de nível empresarial no celular, depois o redesign visual

## Users

**Quem opera a mesa.** Um jogador deixa o próprio celular deitado no meio da mesa de Commander, e de 2 a 6 pessoas o tocam durante uma partida de 1 a 3 horas. Cada uma alcança o aparelho do próprio lado, com uma mão, muitas vezes segurando cartas na outra, e lê o próprio assento de cabeça para baixo ou de lado. O toque é rápido e repetido (ajustes de vida de 1 em 1), a atenção está no jogo e não na tela, e a luz é a da sala. O que muda a decisão de design:
- o aparelho é compartilhado, então nenhum controle pode depender de quem é o dono;
- a leitura é de longe e de vários ângulos, então o número da vida é o elemento dominante;
- um toque errado custa a confiança da mesa inteira, então todo ajuste precisa ser reversível na hora;
- a sessão é longa, então tela acesa, bateria e recarga da página fazem parte da experiência;
- a conexão é a da casa ou da loja de jogo, então a mesa precisa funcionar sem rede e salvar quando ela volta.

**Quem consulta depois.** Cada jogador abre o próprio celular depois da partida ou durante a semana para ver histórico, ranking e estatísticas por deck e comandante, e para discutir o placar com o grupo. A sessão é curta, de leitura, muitas vezes no meio de outra coisa. Ninguém lembra o que viu da última vez.

**Quem chega sem convite.** Desde 2026-12-06 o alcance é público [PRODUCT.md, Users]. Uma pessoa que joga Commander com amigos encontra o app por conta própria, sem ninguém do grupo de origem para explicar. Ela precisa criar conta, criar o playgroup, chamar os amigos e jogar a primeira partida sem ajuda [PRODUCT.md, Product Principles 5]. É o usuário que hoje menos tem caminho desenhado.

**Quem usa só as cartas.** O jogador avulso consulta cartas em português, organiza a coleção e os decks e imprime proxies. Usa o celular para consultar e, para imprimir, provavelmente o desktop. Ignora mesa e ranking.

Para todos: o vocabulário é o da comunidade brasileira de Magic (mesa, assento, comandante, playgroup, 4Fun, proxy, banlist) e os termos de regra seguem o oráculo [PRODUCT.md, Brand Commitments]. Não são termos a explicar, são a língua do usuário.

## Product

PWA instalável em Angular, usado sobretudo no celular (Android e iPhone) e também no navegador do desktop, que a partir de 1024px ganha menu lateral e mestre-detalhe [PRODUCT.md, Platform]. Instalado, abre em tela cheia. Em produção, com um grupo real em uso (a Magicria).

Áreas: entrada (cadastro, PIN de 6 dígitos, PIN temporário por e-mail, convite por link), mesa (nova partida e partida ao vivo), pós-partida (home, histórico, detalhe da partida, ranking, estatísticas), grupo (playgroup, Regras da Casa, perfil) e cartas (busca, coleção, decks, proxies) [PRODUCT.md, Capabilities and Constraints].

O sistema visual atual é a Levitação [DESIGN.md]. Na primeira etapa ele fica como está; a segunda etapa o substitui.

Não há modelo de receita: sem anúncio, sem plano pago, sem venda de dado.

## Constraints

- **Só PT-BR.** Nenhuma tela é desenhada para tradução [PRODUCT.md, Capabilities and Constraints].
- **Uma pessoa desenvolve, publica e testa.** Não há equipe de UX nem de QA. Pesquisa com usuário é conduzida com a Magicria.
- **Publicar é dar push na master.** Front na Vercel, API no Render. Mudança grande sobe atrás de chave desligada até a virada.
- **Aprovação visual antes do código.** Wireframe, direção visual e tela redesenhada são aprovados como página antes da implementação.
- **Dados de carta vêm da Scryfall** e o comandante é sempre escolhido de lá, nunca digitado [PRODUCT.md, Capabilities and Constraints].
- **Sem prazo de entrega.**
- **LGPD.** O app guarda nome, e-mail, ícone e histórico de jogo de pessoas no Brasil.
- **Régua de qualidade:** WCAG 2.2 AA; alvo de toque de 44px; Core Web Vitals no celular (LCP < 2,5 s, INP < 200 ms, CLS < 0,1); as tarefas-chave concluídas sem ajuda por pelo menos 4 de 5 participantes.

## Ethical stance

- **Utilidade, não engajamento.** O app serve a mesa e o registro. Não mede nem otimiza tempo de uso, frequência de abertura ou sessões.
- **Sem sequências nem recompensa de retorno.** Nenhuma contagem de dias seguidos, meta diária, medalha por frequência ou perda por ausência. O ranking compara resultados de partidas, não presença.
- **Ranking sem humilhação.** Quem não venceu continua listado, sem destaque negativo [PRODUCT.md, Capabilities and Constraints]. Nada de "lanterna", último lugar marcado ou texto de provocação.
- **Notificação só por pedido.** Hoje não existe push. Se existir, cada tipo é ativado pela pessoa, desligado por padrão, e o pedido de permissão aparece uma vez, no momento em que a função é usada.
- **Convite e prova social reais.** A entrada pública não exibe contagem de usuários, depoimento ou atividade que não existe [PRODUCT.md, Evidence on Hand].
- **Dado de jogo visível só para o playgroup.** Nada de jogo aparece fora do grupo sem ação explícita de alguém do grupo [PRODUCT.md, Product Principles 3].
- **E-mail só para o PIN.** Sem marketing, sem newsletter.
- **Medição de uso anônima.** O app registra eventos de tela e de ação sem identificar a pessoa: sem nome, e-mail, id de usuário, IP guardado ou impressão digital do aparelho. Os eventos servem para medir a experiência, nunca para segmentar, vender ou reengajar alguém.
- **Ação destrutiva com atrito proporcional.** Encerrar partida, eliminar jogador, sair, remover membro e apagar deck pedem confirmação ou permitem desfazer. Ajuste de vida não pede confirmação, tem desfazer.
- **Aviso de instalação uma vez.** O convite para instalar o PWA aparece uma vez e some quando dispensado.
- **Coleção sem rolagem infinita compulsiva.** Busca e coleção mostram o total e têm fim.

## Success

**Para a mesa:** do início ao fim da partida, a mesa usa um celular só, ninguém pergunta "de quem é esse número", nenhum toque errado fica sem volta e nenhuma partida se perde por recarga, rede ou troca de aparelho.

**Para quem consulta:** o resultado da noite está no app sem que ninguém tenha anotado nada, e a pessoa acha o que procura (quem venceu, como está o ranking, como vai o próprio deck) em poucos toques.

**Para quem chega:** uma mesa que nunca ouviu falar do MTG Track chega à primeira partida encerrada sem ajuda de ninguém de fora.

**Para o produto:** mesas além da Magicria usam o app semana após semana.
