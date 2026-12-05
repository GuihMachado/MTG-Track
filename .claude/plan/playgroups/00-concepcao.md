# Concepção: Playgroups — ambientes separados por grupo de jogadores

**Slug:** playgroups
**Data:** 2026-12-04
**Status:** 🟢 Pronto para o phased-planner
**Entrevistado:** Guilherme (GuihMachado)
**Próximo passo:** `/phased-planner .claude/plan/playgroups/00-concepcao.md` (contexto limpo)

## Problema e Objetivo

O MTG Track vai passar a ser usado por outro grupo de pessoas além do grupo original. Hoje o app
tem um único ambiente: qualquer conta que faz login vê o histórico de partidas, o ranking, as
estatísticas, as Regras da Casa e os decks de todas as outras contas.

Com esta entrega, cada grupo de jogadores passa a ter um **playgroup**: um ambiente isolado, com
histórico, ranking, estatísticas e Regras da Casa próprios. Qualquer jogador pode criar um playgroup
e chamar outros por um link de convite. O ambiente que existe hoje vira o playgroup **Magicria** e
fica restrito a quem já está nele.

Percebe-se que deu certo quando: (a) uma conta de fora da Magicria não consegue ver nada da
Magicria; (b) dois playgroups têm rankings independentes; (c) alguém cria um playgroup, manda o link
e o convidado entra sem ajuda; (d) o pessoal da Magicria abre o app depois da virada e não nota
diferença.

## Personas e Permissões

- **Dono** — quem criou o playgroup (ou recebeu a posse). Exatamente um por playgroup.
- **Administrador** — membro promovido pelo dono.
- **Membro** — quem entrou pelo link.
- **Conta sem playgroup** — o "jogador avulso": conta válida que não participa de nenhum playgroup.
- **Não-membro** — qualquer conta em relação a um playgroup de que não participa: não vê nada dele.

Uma mesma conta pode participar de vários playgroups, com papel diferente em cada um.

| Ação | Dono | Admin | Membro |
|---|---|---|---|
| Ver histórico, ranking, estatísticas do playgroup | ✅ | ✅ | ✅ |
| Abrir e encerrar partida | ✅ | ✅ | ✅ |
| Editar Regras da Casa | ✅ | ✅ | ✅ |
| Ver e copiar o link de convite | ✅ | ✅ | ✅ |
| Sair do playgroup | só após transferir a posse | ✅ | ✅ |
| Renomear o playgroup | ✅ | ✅ | — |
| Renovar o link de convite | ✅ | ✅ | — |
| Remover membro comum | ✅ | ✅ | — |
| Remover administrador | ✅ | — | — |
| Promover / rebaixar administrador | ✅ | — | — |
| Transferir a posse | ✅ | — | — |
| Apagar o playgroup | ✅ | — | — |

O dono não pode ser removido por ninguém.

## Entrada e Saída

- **Criar playgroup:** a partir do seletor de playgroup e do estado vazio das telas de jogo. Ao
  concluir, o playgroup novo fica ativo e a pessoa vê o link de convite para compartilhar. Ao
  desistir, volta para onde estava.
- **Entrar por convite:** chega-se pelo link (colado no WhatsApp, tipicamente). Ao concluir, a
  pessoa cai no início do app com o playgroup novo ativo. Ao desistir (não confirmar), nada muda.
- **Gestão do playgroup** (membros, link, renomear, sair, apagar): alcançada a partir do seletor de
  playgroup. Sair ou apagar leva a outro playgroup da pessoa, ou ao estado sem playgroup.

## Estado Inicial

- **Conta nova sem convite / conta que saiu do último playgroup:** consulta de cartas, proxies,
  coleção e decks funcionam normalmente. Nova partida, histórico, ranking, estatísticas, início e
  Regras da Casa mostram um vazio com duas ações: "Criar playgroup" e "Tenho um link de convite".
- **Playgroup recém-criado:** um membro (o dono), nenhuma partida, ranking só com o dono em zero,
  Regras da Casa com o documento padrão.
- **Contas existentes no dia da virada:** já são membros da Magicria, com a Magicria ativa.

## Requisitos Funcionais

- **RF-001** — Criar playgroup informando um nome.
  - **CA-001.1** — Quem cria vira dono, sem tela de confirmação de papel.
  - **CA-001.2** — O playgroup criado fica ativo imediatamente e o link de convite é mostrado.
  - **CA-001.3** — Nome com menos de 3 ou mais de 40 caracteres é recusado com mensagem; nome igual
    ao de outro playgroup é aceito.
  - **CA-001.4** — O playgroup novo nasce com as Regras da Casa no documento padrão.

- **RF-002** — Seletor de playgroup ativo.
  - **CA-002.1** — A pessoa vê a lista dos playgroups de que participa e qual está ativo.
  - **CA-002.2** — O playgroup ativo é lembrado ao fechar e reabrir o app.
  - **CA-002.3** — O nome do playgroup ativo fica visível na navegação do app.
  - **CA-002.4** — Trocar de playgroup atualiza início, histórico, ranking, estatísticas e Regras da
    Casa de uma vez.

- **RF-003** — Isolamento dos dados de jogo por playgroup.
  - **CA-003.1** — Histórico, ranking, estatísticas (inclusive por deck e confrontos), início e
    Regras da Casa mostram apenas dados do playgroup ativo.
  - **CA-003.2** — Na nova partida, só membros atuais do playgroup ativo podem ser escolhidos como
    jogadores, e só decks desses membros aparecem para empréstimo.
  - **CA-003.3** — Abrir o endereço direto de uma partida ou estatística de um playgroup de que a
    pessoa não participa não revela nada dele.
  - **CA-003.4** — Rankings de dois playgroups são independentes: uma partida registrada em um não
    altera nenhum número do outro.

- **RF-004** — Link de convite do playgroup.
  - **CA-004.1** — Cada playgroup tem um único link vigente, que serve para qualquer número de
    pessoas e não vence sozinho.
  - **CA-004.2** — Qualquer membro vê e copia o link.
  - **CA-004.3** — Dono ou administrador renova o link; o link anterior deixa de funcionar na hora.

- **RF-005** — Entrar no playgroup pelo link, sem aprovação.
  - **CA-005.1** — A página do convite mostra o nome do playgroup e pede confirmação antes de entrar.
  - **CA-005.2** — Quem já está logado confirma e vira membro imediatamente, com o playgroup ativo.
  - **CA-005.3** — Quem não está logado faz login e, depois dele, chega à confirmação do convite.
  - **CA-005.4** — Quem não tem conta cria a conta (cadastro, PIN temporário por e-mail, criação do
    PIN) e, ao final, entra no playgroup do convite sem precisar abrir o link de novo, desde que
    conclua no mesmo aparelho/navegador.

- **RF-006** — Gestão de membros.
  - **CA-006.1** — Todo membro vê a lista de membros com o papel de cada um.
  - **CA-006.2** — O dono promove membro a administrador e rebaixa administrador a membro.
  - **CA-006.3** — Dono remove qualquer um exceto a si; administrador remove apenas membros comuns.
  - **CA-006.4** — Ao remover alguém, o app oferece renovar o link de convite na mesma ação.

- **RF-007** — Sair do playgroup e transferir a posse.
  - **CA-007.1** — Membro e administrador saem com uma confirmação.
  - **CA-007.2** — O dono transfere a posse a qualquer membro; ao transferir, deixa de ser dono
    (permanece como administrador).
  - **CA-007.3** — O dono não consegue sair enquanto for dono; o app explica que precisa transferir
    a posse antes.

- **RF-008** — Renomear e apagar o playgroup.
  - **CA-008.1** — Dono ou administrador renomeia; o novo nome aparece para todos os membros.
  - **CA-008.2** — Só o dono apaga, e precisa digitar o nome do playgroup para confirmar.
  - **CA-008.3** — Apagar remove partidas, ranking, estatísticas e Regras da Casa do playgroup de
    forma definitiva; decks e coleção dos membros permanecem.

- **RF-009** — Uso do app sem playgroup.
  - **CA-009.1** — Consulta de cartas, proxies, coleção e decks funcionam sem playgroup.
  - **CA-009.2** — As telas de jogo mostram o vazio com "Criar playgroup" e "Tenho um link de
    convite", em vez de erro ou lista vazia sem explicação.

- **RF-010** — Total geral no perfil.
  - **CA-010.1** — O perfil mostra vitórias, partidas e win rate somando todos os playgroups de que
    a pessoa participa hoje, seguindo as mesmas regras de contagem do ranking.
  - **CA-010.2** — O total geral não mostra adversários, partidas individuais nem nomes de
    playgroups alheios ao contexto.

- **RF-011** — Transição do ambiente atual para o playgroup Magicria.
  - **CA-011.1** — Todas as contas existentes viram membros da Magicria; a conta do Guilherme é a
    dona.
  - **CA-011.2** — Todas as partidas existentes e o documento atual de Regras da Casa passam a
    pertencer à Magicria.
  - **CA-011.3** — Depois da virada, ranking, histórico e estatísticas da Magicria são idênticos aos
    de antes.
  - **CA-011.4** — Conta criada depois da virada, sem convite, não vê nada da Magicria.

## Mockups

Não há `mockups/` na pasta. Pela convenção do projeto (propostas de design vão como página visual e
só entram no código depois do aval do usuário), o planner deve prever a aprovação visual das telas
novas — seletor, criação, página de convite, gestão de membros, estado vazio — antes de implementá-las.

## Fluxos

### FX-001 — Criar playgroup e convidar `RF-001, RF-004`
1. A pessoa abre o seletor de playgroup (ou o estado vazio) e escolhe "Criar playgroup".
2. Informa o nome e confirma.
3. O playgroup é criado, fica ativo, e o app mostra o link de convite com ação de copiar.
4. A pessoa cola o link para os amigos.
   └─ se o nome for inválido → mensagem no campo, nada é criado.

### FX-002 — Convidado com conta entra `RF-005`
1. Abre o link. Se não estiver logado, faz login e volta ao convite.
2. Vê o nome do playgroup e confirma.
3. Vira membro; o playgroup fica ativo e ele cai no início.
   └─ se já for membro → EC-001.
   └─ se o link não for mais válido → FX-005.

### FX-003 — Convidado sem conta entra `RF-005`
1. Abre o link e escolhe criar conta.
2. Faz o cadastro (nome + e-mail), recebe o PIN temporário por e-mail, cria o próprio PIN.
3. Ao concluir, já é membro do playgroup do convite, que fica ativo.
   └─ se concluir em outro aparelho/navegador → EC-006.

### FX-004 — Trocar de playgroup `RF-002, RF-003`
1. A pessoa abre o seletor e escolhe outro playgroup.
2. Início, histórico, ranking, estatísticas e Regras da Casa passam a mostrar o playgroup escolhido.
   └─ se houver partida em andamento → EC-003.

### FX-005 — Link inválido (triste) `RF-004, RF-005`
1. A pessoa abre um link que foi renovado, pertence a playgroup apagado ou nunca existiu.
2. O app avisa que o convite não vale mais e orienta a pedir um link novo.
3. A conta (se houver) continua funcionando normalmente; nenhum dado do playgroup é revelado.

### FX-006 — Remoção de membro (triste para o removido) `RF-006`
1. Dono ou administrador remove um membro e decide se renova o link junto.
2. O removido, na próxima ação dentro daquele playgroup, é avisado de que não faz mais parte dele.
3. Ele cai em outro playgroup de que participa, ou no estado sem playgroup.
4. Suas partidas continuam no histórico do playgroup; ele some do ranking e da escolha de jogadores.

### FX-007 — Dono quer sair (triste) `RF-007, RF-008`
1. O dono tenta sair.
2. O app informa que é preciso transferir a posse antes e oferece a lista de membros.
   └─ se ele for o único membro → a única saída é apagar o playgroup (RF-008).
3. Após transferir, ele pode sair como qualquer administrador.

### FX-008 — Dia da virada `RF-011`
1. Um membro do grupo original abre o app depois da atualização.
2. Está na Magicria, com os mesmos números, partidas e regras de antes.
   └─ se a sessão dele estava aberta antes da virada → continua funcionando ou, no pior caso, pede
      login de novo; nunca mostra tela vazia de "sem playgroup".

## Regras de Negócio

- **RN-001** — Dado de jogo (partida, ranking, estatística, Regras da Casa) nunca é visível a quem
  não é membro atual do playgroup dono do dado, por nenhum caminho, inclusive endereço direto.
  *Por quê:* é o problema que originou a entrega. *Decidido em:* 2026-12-04.
- **RN-002** — Decks e coleção pertencem à pessoa, não ao playgroup, e a acompanham em todos os
  playgroups. Os decks de alguém só são visíveis a quem divide ao menos um playgroup com ela — e, na
  nova partida, só aos membros do playgroup ativo. A coleção continua visível só ao dono.
  *Por quê:* quem joga em dois grupos não deve cadastrar tudo duas vezes; o empréstimo de deck na
  mesa precisa continuar. *Decidido em:* 2026-12-04.
- **RN-003** — Todo playgroup tem exatamente um dono, sempre. *Por quê:* evita playgroup sem ninguém
  capaz de administrar. *Decidido em:* 2026-12-04.
- **RN-004** — Quem sai ou é removido: suas partidas permanecem no histórico com o nome; ele deixa
  de aparecer no ranking e na escolha de jogadores e perde o acesso. As partidas de que participou
  continuam contando para os números dos demais. Se voltar, volta com os números que tinha.
  *Por quê:* apagar partidas mexeria nos números de todos os outros jogadores. *Decidido em:* 2026-12-04.
- **RN-005** — Remover não bloqueia: o removido pode voltar por um link válido. Para impedir,
  renova-se o link. *Por quê:* evita lista de bloqueados na V1. *Decidido em:* 2026-12-04.
- **RN-006** — A partida pertence ao playgroup ativo no momento em que foi aberta, para sempre.
  *Por quê:* ranking por playgroup exige dono inequívoco da partida. *Decidido em:* 2026-12-04.
- **RN-007** — As regras de contagem existentes (4Fun fora do ranking, só partida finalizada conta,
  jogador sem vitória permanece listado com zero) valem dentro de cada playgroup, sem alteração.
  *Decidido em:* 2026-12-04.
- **RN-008** — Entrada por link é imediata, sem aprovação. *Por quê:* grupo de amigos; link
  renovável e remoção cobrem o engano. *Decidido em:* 2026-12-04.
- **RN-009** — Números pessoais (início, estatísticas por deck, confrontos) seguem o playgroup
  ativo; a única soma entre playgroups é o total geral do perfil (RF-010). *Por quê:* somar faria
  adversários e partidas de um grupo aparecerem dentro de outro. *Decidido em:* 2026-12-04.
- **RN-010** — Editar as Regras da Casa continua aberto a todo membro, como hoje. *Decidido em:* 2026-12-04.

## Edge Cases

- **EC-001** — Abrir o link de um playgroup de que já é membro → nenhuma duplicação; o app apenas
  torna esse playgroup o ativo e avisa que a pessoa já faz parte.
- **EC-002** — Abrir um link de convite com partida em andamento no aparelho → a entrada no
  playgroup acontece, mas a mesa não é abandonada e o playgroup ativo não muda até a partida fechar.
- **EC-003** — Tentar trocar de playgroup com partida em andamento → bloqueado, com aviso de que é
  preciso encerrar a partida antes.
- **EC-004** — Membro removido (ou que saiu) enquanto é jogador de uma partida em andamento → a
  partida segue e pode ser encerrada normalmente por quem ficou, inclusive com ele como vencedor.
- **EC-005** — Playgroup apagado enquanto outro membro o usa → na próxima ação ele é avisado e cai
  em outro playgroup seu ou no estado sem playgroup.
- **EC-006** — Convidado sem conta conclui o cadastro em outro aparelho/navegador (abriu o e-mail do
  PIN em outro lugar) → entra sem playgroup, vê o estado vazio e abre o link de novo. Sem tratamento
  especial — decisão consciente, 2026-12-04, porque reabrir o link resolve.
- **EC-007** — Partida antiga em que alguém usou deck emprestado de quem depois saiu → a partida
  mantém comandante e retrato como registrados.
- **EC-008** — Dois administradores agem ao mesmo tempo sobre o mesmo membro (remover, por exemplo)
  → vale o primeiro; o segundo vê a lista atualizada, sem erro confuso.
- **EC-009** — Dono é o único membro e quer sair → só pode apagar o playgroup.
- **EC-010** — Pessoa sai do playgroup que estava ativo → passa para outro playgroup seu; se não
  houver, estado sem playgroup.
- **EC-011** — Administrador é rebaixado ou removido enquanto está na tela de gestão → a próxima
  ação administrativa dele é recusada com aviso, e a tela passa a refletir o papel atual.
- **EC-012** — Link renovado enquanto um convidado está no meio do cadastro com o link antigo → ao
  concluir, o convite não vale mais: ele entra sem playgroup e vê o aviso do FX-005.
- **EC-013** — Posse transferida para alguém que em seguida é o alvo de uma remoção em andamento →
  o dono não pode ser removido; a remoção é recusada.
- **EC-014** — Total geral do perfil para quem saiu de um playgroup → as partidas daquele playgroup
  deixam de entrar no total (soma apenas playgroups atuais).

## Alternativas Consideradas e Descartadas

### Uma comunidade por conta
**Descrição:** cada conta pertenceria a um único grupo.
**Por que foi descartada:** quem joga em dois grupos precisaria de dois e-mails; o próprio dono do
produto quer estar na Magicria e em outros.

### Tudo separado por playgroup (inclusive decks e coleção)
**Descrição:** decks e coleção recadastrados em cada grupo.
**Por que foi descartada:** duplica o trabalho de quem está em dois grupos sem ganho de privacidade real.

### Decks 100% privados
**Descrição:** ninguém vê deck de ninguém.
**Por que foi descartada:** mataria o empréstimo de deck na mesa, que já existe e é usado.

### Link com validade / um link por convidado
**Descrição:** convite que expira, ou individual e de uso único.
**Por que foi descartada:** o link colado no WhatsApp do grupo morreria; link único renovável cobre o vazamento.

### Entrada com aprovação
**Descrição:** o link geraria um pedido a ser aceito.
**Por que foi descartada:** tela e fila a mais para um público de amigos; remoção + renovação bastam.

### Só dono e membros / todos iguais
**Descrição:** sem o papel de administrador, ou sem papel nenhum.
**Por que foi descartada:** o usuário quer poder delegar a administração; sem papéis, um membro poderia expulsar os outros.

### Bloqueio de removidos
**Descrição:** removido não entraria mais por link algum.
**Por que foi descartada:** exige lista de bloqueados; renovar o link resolve na V1.

### Posse passando sozinha quando o dono sai
**Descrição:** o administrador mais antigo herdaria a posse.
**Por que foi descartada:** preferiu-se a transferência explícita antes de sair.

### Obrigar a criar/entrar em playgroup, ou playgroup pessoal automático
**Descrição:** não existir conta sem playgroup.
**Por que foi descartada:** o jogador avulso (cartas, proxies, coleção) é um público previsto do produto.

### Nomes "Grupo" e "Comunidade"
**Descrição:** outros nomes para o conceito.
**Por que foi descartada:** o usuário escolheu "Playgroup", termo nativo de quem joga Magic. "Mesa"
foi evitado porque o app já usa a palavra para a partida em andamento.

## Fora de Escopo

| Item | Quando | Por quê |
|---|---|---|
| Aprovação de entrada e lista de bloqueados | Futuro | Link renovável + remoção cobrem a V1 |
| Convite individual ou por e-mail; link com validade | Futuro | Um link do playgroup basta |
| Playgroups públicos ou busca de playgroups | Nunca (por ora) | O produto é para grupos fechados de amigos |
| Ranking entre playgroups | Nunca | O pedido é justamente rankings independentes |
| Mover partidas de um playgroup para outro | Futuro | Raro; complica a RN-006 |
| Jogador convidado sem conta na partida | Futuro | Hoje todo jogador é uma conta |
| Imagem/avatar do playgroup | Próximo incremento | Cosmético |
| Notificações de entrada, saída e remoção | Próximo incremento | Não bloqueia o uso |
| Decks ou coleção separados por playgroup | Nunca | Contraria a RN-002 |

## Premissas

- [x] "Implementar em outro lugar" = outro grupo de pessoas usando o **mesmo app, no mesmo
  endereço** — não uma segunda instalação. Confirmado no checkpoint de 2026-12-04.
- [x] Playgroup novo nasce com o documento padrão das Regras da Casa (o mesmo do "reset" atual).
- [x] Nome de 3 a 40 caracteres, podendo repetir entre playgroups; sem limite de playgroups por
  pessoa nem de membros por playgroup.
- [x] Administrador também renomeia o playgroup.
- [x] A página do convite mostra o nome do playgroup e pede confirmação antes de entrar.
- [x] Ao transferir a posse, o antigo dono permanece como administrador.
- [ ] A conta dona da Magicria é a do Guilherme — ⚠️ o planner deve prever que a conta seja
  indicada na hora da transição, não presumida por id.

## Perguntas em Aberto

| # | Pergunta | Bloqueia o plano? | Dono | Status |
|---|---|---|---|---|
| 1 | Há contas de teste ou de terceiros hoje que devem ser removidas da Magicria após a virada? | Não — a migração leva todos; a remoção é manual, pelo próprio app | Guilherme | 🟡 Aberta |

## Referências no Repositório

- `CONTEXT.md` — visão do produto, públicos (inclui o "jogador avulso") e regras de negócio atuais.
- `MTG/src/models/user.ts` — a conta hoje: sem vínculo com grupo nem papel.
- `MTG/src/models/match.ts` — a partida hoje: sem dono de grupo.
- `MTG/src/models/house-rules.ts` — Regras da Casa como documento único global ("o grupo é fixo,
  então uma linha basta").
- `MTG/src/models/deck.ts`, `MTG/src/models/collection-entry.ts` — decks e coleção já pertencem ao usuário.
- `MTG-ui/src/app/app.routes.ts` — rotas e guards atuais (login, cadastro, criar PIN, mesa com
  `stayAtTable`), por onde o fluxo de convite precisa passar.

## Handoff para o phased-planner

**Decisões travadas (não re-litigar sem registrar motivo):** multi-participação; isolamento conforme
RN-001/RN-002; link único renovável sem validade; entrada direta; três papéis com a tabela de
permissões; transferência explícita de posse; apagar definitivo só pelo dono; remoção sem bloqueio;
histórico preservado e ranking só de membros atuais; números pessoais pelo playgroup ativo + total
geral no perfil; nome do conceito "Playgroup".

**O que o desenho técnico precisa honrar:**
- **O isolamento vale no servidor**, não só na tela: nenhum dado de jogo pode sair para não-membro,
  inclusive por endereço direto (CA-003.3).
- **A transição para a Magicria roda em produção com dados reais** e não pode alterar nenhum número
  (CA-011.3). Restrições conhecidas do projeto: mudança de schema em produção é feita por SQL rodado
  à mão pelo usuário (Neon), antes de subir a versão; `synchronize` do TypeORM não alarga `varchar`.
- **O convite precisa atravessar o cadastro por PIN** (cadastro → PIN por e-mail → criar PIN) sem se
  perder, no mesmo navegador (CA-005.4).
- **Partida em andamento** já impede sair da mesa; troca de playgroup e convite respeitam isso
  (EC-002, EC-003).
- Convenções do projeto: erro de negócio da API sai como 500 com `{ message }` (exceções em `/auth`
  e nos endpoints de partida); front zoneless exige signals para estado lido pela view; bundle
  inicial do front está no teto — telas novas de uso raro entram sob demanda.
- **Telas novas passam por aprovação visual antes do código** (convenção do projeto).

**Decisão que vale para features futuras — promover ao ledger do projeto:** todo dado de jogo
pertence a um playgroup e é visível só aos seus membros atuais; dado de cartas (decks, coleção)
pertence à pessoa. Qualquer feature futura que crie dado novo precisa declarar de que lado fica.
