# Decisões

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
