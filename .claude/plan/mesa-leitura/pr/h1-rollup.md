# Pacote Mesa: inspeção humana (H.1 a H.6)

Tudo está atrás da chave `mesaLeitura`. Ela está ligada no dev e desligada em produção, então nada mudou para quem usa o app hoje. Rascunhos de referência: `docs/ux/wireframes-mesa-leitura.html` (as telas foram exportadas para comparação como wf-rosca, wf-seis e wf-gestos).

Para ver no dev, use `?leitura=nova`. Para ver como é hoje, use `?leitura=antiga`.

Commits na master do MTG-ui, todos pushados:

| Fase | Commit | O que entrou |
|---|---|---|
| 1 | 9f75724 | Chave `mesaLeitura` (dev ligada, prod desligada) |
| 2 | 3ddd216 | Cor na ordem dos lugares; Salvar "a cada 10 min"; fatia Gestos |
| 3 | 66f019c | Painel "Gestos da mesa" |
| 4 | 12b94bc | Texto legível: piso de 12px, corte pela largura, numeral e selos |
| 5 | 44eb1ae | Foco pelo teclado (armadilha CDK, anel só com teclado) e afundar ao toque |
| doc | 021f82a | mesa-leitura.md, copy, journey, states, backlog e roteiro |
| revisão | 4ab90ca |
| H.1 | 4172949 | Mesa só em pé; numeral cabe no vão entre − e + | Correções da revisão: quebra com hífen, refazer cortes quando a fonte chega, "a cada N min" vindo de AUTOSAVE_MS |

## H.1: prints contra os rascunhos

Os prints estão em `pr/images/`. **Todos refeitos com o celular em pé sobre a mesa (375x812)** depois da sua decisão no H.1 (`mesa-so-em-pe`): a mesa só vale no layout original, com cada placa na horizontal para quem senta ali. Os prints em paisagem foram descartados.

| Critério | Print | Tela do rascunho | Veredito do agente (contexto limpo) | O que conferir |
|---|---|---|---|---|
| C2.2 Cor na ordem dos lugares | `app-cor-4.png`, `app-cor-6.png` (mesa à esquerda, rosca à direita) | Rosca, subvista Cor | APROVADO nas duas mesas (refeito em pé) | As fatias seguem a volta dos assentos em pé, no sentido do relógio, começando pelo assento de cima à esquerda |
| C2.4 Rosca com Gestos | `app-rosca-gestos.png` (refeito em pé) | Rosca com Gestos | APROVADO | 7 fatias, Gestos entre Dado e Salvar, Salvar com "a cada 10 min" |
| C3.1 Painel Gestos da mesa | `app-gestos.png`, `app-gestos-retrato.png` (375x812) | Gestos da mesa | APROVADO depois de 1 rodada (mais espaço entre linhas, − e + maiores no pictograma do toque) | Os seis textos e o Entendi |
| C4.2 Nome longo | `app-nome-longo.png` (refeito em pé) | Rosca, centro | APROVADO. Depois do veredito, a revisão trocou a quebra: era "Maximili… / Bartolo…", agora é "Maximilia- / no Barto…", com o "…" só na última linha | Se a quebra com hífen lê bem |
| C4.3 Mesa de 6 com 1240 | `app-seis-1240.png` (em pé) | Mesa de 6 | APROVADO | Em pé o 1240 fica do tamanho do 40: o numeral agora só encolhe o que precisa para caber entre − e + (88888 é o único que encolhe, para 68px). O "−12" não existe na tela: vida 0 ou menos mostra FORA |
| C4.4 Selos com "+N" | `app-selos-mais.png` (a placa recortada e girada como o jogador a vê) | Mesa de 6, assento | APROVADO | Com o numeral cheio sobra 1 linha: 4 selos e "+1" |
| C5.3 Anel pelo teclado em tela de toque | `app-foco-teclado.png` (375x812, toque emulado) | Rosca | APROVADO | O anel claro em volta de "Turno 1" |

Outros prints, de contexto:
- `app-mesa-chave-desligada.png`: a rosca com a chave desligada (em paisagem, só de referência dos textos de hoje).
- `app-gestos.png` é o painel em paisagem; o de referência agora é `app-gestos-retrato.png`.

**Resposta de Guilherme:** ☑ aprovados em 2026-12-08 (todos em pé).

## H.2: resíduos

Itens que ficaram para você decidir: aceitar, consertar agora ou mandar para o backlog.

| Id | Fase | Resíduo | Sugestão |
|---|---|---|---|
| ~~grade-seis-3x2~~ | 4 | Superado: vinha da mesa em paisagem, rejeitada | — |
| selo-mais-fundo | 4 | O selo "+N" tem fundo fraco e fica perto do + da vida; pode ler como "+2 de vida" | Consertar: dar ao "+N" a mesma pílula dos outros selos |
| ~~folga-numeral-controles~~ | 4 | Superado: em pé a folga do 1240 é de 22px | — |
| legenda-centro-contraste | 4 | A legenda do centro em cinza sobre o roxo; conferir 4,5:1 | Medir na Fase 5 (visual) |
| nome-cortado-sem-completo | 4 | No centro, um nome em que cada palavra é maior que o furo fica partido; o nome inteiro não aparece na rosca. Depois da revisão, a quebra é com hífen | Aceitar |
| ~~selos-duas-por-linha~~ | 4 | Superado: era da paisagem | — |
| foco-na-acao-destrutiva | 5 | Em Recomeçar e Fechar sem vencedor o foco começa no confirmar; um Enter a mais recomeça ou descarta a partida | Consertar: foco no botão de cancelar |
| anel-mais-grosso | 5 | O anel da fatia tem ~1,8px na tela | Aceitar ou engrossar para 3 unidades |
| anel-encosta-legenda | 5 | A legenda do centro fica quase encostada no arco de dentro da fatia focada | Aceitar |
| aperto-com-dedo-real | 5 | O afundar foi provado copiando a regra `:active`, sem dedo de verdade | Você confere no celular na virada |
| hub-no-ciclo-quem-venceu | 5 | Em Quem venceu? o centro da mesa entra no ciclo do Tab | Aceitar |
| dica-lugar-9px | doc | A dica "Tocar para trocar" do modo Lugar continua em 9px; ficou fora das vistas medidas no C4.1 | Consertar: uma regra de 12px em `seat-leitura.css` |
| nome-no-assento | doc | O #9 também cita o nome cortado no assento; o pacote só mudou "Quem começa" e Cor, como o doc pedia | Backlog |
| legenda-turno-quebra | revisão | Na rosca raiz a legenda do centro quebra em "Turno 1" / "· 01:36", com o ponto no começo da segunda linha | Consertar: quebrar antes do "·" sem levá-lo, ou tirar o ponto quando quebra |
| hifen-deixa-um-caractere | revisão | A quebra com hífen pode deixar 1 caractere sozinho na linha de baixo, ou partir um emoji de nome | Aceitar |
| listener-fontes-sem-chave | revisão | O aviso de fonte carregada fica ligado mesmo com a chave desligada (inofensivo) | Aceitar; some na limpeza depois da virada |
| nome-sob-o-centro | H.1 | Em pé, na mesa de 6, a ficha TURNO cobre o meio do nome do comandante do assento do meio à direita ("KENRITH, …TURNED KING") | Conferir se já acontece com a chave desligada e consertar |
| legenda-centro-encosta | H.1 | "Toque para limpar" e o relógio encostam no anel do centro da rosca | Consertar junto com legenda-turno-quebra |
| selos-uma-linha-com-mais | H.1 | Em pé, com o numeral cheio, sobra 1 linha de selos e o 5º vira "+1" | Aceitar |
| autosave-abaixo-de-30s | revisão | "a cada N min" arredonda; um intervalo abaixo de 30 s daria "0 min" | Aceitar |

**Resposta de Guilherme:** ☐

## H.3: decisões levantadas na revisão

- **H.3.1:** o apoio "a cada 10 min" de Salvar promete um salvamento periódico, mas o automático só sai se a mesa mudou desde o último salvamento. Qual opção?
  - manter o texto;
  - trocar (por exemplo, "sozinha, a cada 10 min se mudar");
  - aceitar como está.
- **H.3.2:** o selo "+N" só informa. Os contadores escondidos aparecem deslizando na sua direção. Aceitar assim, ou fazer o "+N" levar à vista de contadores?

**Resposta de Guilherme:** ☐

## H.4: virada (roteiro)

Não tem SQL nem API.

1. Em `MTG-ui/src/environments/environment.prod.ts`, troque `mesaLeitura: false` por `mesaLeitura: true`. Atualize o comentário ao lado para dizer que a chave está ligada.
2. Commit na master do MTG-ui: `Feat: liga o pacote Mesa (leitura e acessibilidade) em produção`. Depois, `git push`.
3. Espere a Vercel publicar e confira o bundle de fora. No `main-*.js` do site deve estar `mesaLeitura:!0`, ou abra a mesa e veja a fatia Gestos.
4. No celular, abra uma partida, toque no centro da mesa e confira:
   - a fatia Gestos aparece;
   - o painel abre e fecha;
   - Salvar diz "a cada 10 min" antes do primeiro salvamento;
   - as fatias afundam ao toque.
5. Para desligar no aparelho sem novo deploy, use `?leitura=antiga`. A escolha fica no `localStorage`; `?leitura=nova` volta.

## H.5: ledger

Promover `anel-por-modalidade` para `docs/decisions.md` com status active. O anel de foco da mesa segue a última entrada (teclado), não o tipo de ponteiro.

## H.6: limpeza

Depois da virada, remover `.claude/plan/mesa-leitura/` num commit `Chore:`.

## Decisões tomadas durante a execução (no plan.json)

| Fase | Decisões |
|---|---|
| 2 | icone-gestos-nas-regras |
| 4 | piso-medido-na-tela, apoio-e-legenda-em-sans, corte-por-canvas, nome-no-centro-encolhe, numeral-encolhe-com-3, vida-negativa-fora, selos-medidos-no-layout |
| 5 | foco-quem-venceu, foco-volta-ao-centro, foco-so-com-teclado, primeiro-botao-recomecar |
