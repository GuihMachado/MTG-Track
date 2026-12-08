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
| C2.4 Rosca com Gestos | `app-rosca-gestos.png` (refeito em pé) | Rosca com Gestos | APROVADO | 7 fatias, Gestos entre Dado e Salvar (o "a cada 10 min" saiu no H.3.1) |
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

Respondidos por você em 2026-12-08. Consertos provados no navegador (375x812, partida QA 130) e nos testes (460 passam; build sem erro).

| Id | Sua resposta | Como ficou |
|---|---|---|
| selo-mais-fundo | Não deve ter "+N" | Superado: o selo "+N" saiu |
| selos-uma-linha-com-mais | Selos quebram em 2 linhas | Todos os selos aparecem; 5 selos ficam em 3 + 2 (`app-seis-selos-nome.png`) |
| legenda-centro-contraste, legenda-turno-quebra, legenda-centro-encosta | Consertar as três | Legenda do centro só com o relógio (o turno já está na fatia Turno); no dado, "Limpar". Uma linha, longe do anel, cinza mais claro |
| anel-mais-grosso, anel-encosta-legenda | Engrossar e afastar | Anel de teclado com 2,5; legenda 2 unidades mais longe |
| hub-no-ciclo-quem-venceu | Tirar do ciclo | Hub fora do Tab em Quem venceu? |
| foco-na-acao-destrutiva | Foco no cancelar | Recomeçar abre em "Continuar a partida"; Fechar sem vencedor, em "Voltar" |
| dica-lugar-9px | Subir para 12px | 12px (a dica só existe no assento antigo) |
| nome-sob-o-centro | Consertar | Nos assentos do meio da mesa de 6, o nome vai em 1 linha e não entra mais na ficha |
| hifen-deixa-um-caractere | Exigir 2+ letras | Regra no label-fit.ts, com teste |
| nome-cortado-sem-completo | (junto do hífen) | Aceito: o nome inteiro aparece no assento |
| listener-fontes-sem-chave | Corrigir | O ouvinte só nasce com a chave |
| autosave-abaixo-de-30s | Corrigir | Superado: o texto "a cada N min" saiu |
| aperto-com-dedo-real | Você confere no celular | Aceito; fica para a virada |
| nome-no-assento | Manter o nome do comandante | Decidido; fecha o #9 neste pacote |

**Extra (pedido seu durante o H.2):** fatias, centro da rosca e moeda não mostram mais o contorno quadrado do navegador (decisão `sem-contorno-quadrado`). O anel do teclado é só o traço (`app-rosca-sem-quadrado.png`).

**Resposta de Guilherme:** ☑ 2026-12-08.

## H.3: decisões levantadas na revisão

- **H.3.1:** "somente remova o texto". Salvar fica sem apoio antes do primeiro salvamento (`salvar-sem-apoio`).
- **H.3.2:** primeiro "abrir a vista de contadores", depois corrigido para "não deve ter esse +N" (`sem-selo-mais`).

**Resposta de Guilherme:** ☑ 2026-12-08.

## H.4: virada (roteiro)

Não tem SQL nem API.

1. Em `MTG-ui/src/environments/environment.prod.ts`, troque `mesaLeitura: false` por `mesaLeitura: true`. Atualize o comentário ao lado para dizer que a chave está ligada.
2. Commit na master do MTG-ui: `Feat: liga o pacote Mesa (leitura e acessibilidade) em produção`. Depois, `git push`.
3. Espere a Vercel publicar e confira o bundle de fora. No `main-*.js` do site deve estar `mesaLeitura:!0`, ou abra a mesa e veja a fatia Gestos.
4. No celular, abra uma partida, toque no centro da mesa e confira:
   - a fatia Gestos aparece;
   - o painel abre e fecha;
   - Salvar não tem apoio antes do primeiro salvamento;
   - nenhum quadrado aparece em volta do que você toca;
   - as fatias afundam ao toque (aperto-com-dedo-real);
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
| 5 | foco-quem-venceu, foco-volta-ao-centro, foco-so-com-teclado, primeiro-botao-recomecar (substituída por foco-no-cancelar) |
| H.2/H.3 | sem-selo-mais, salvar-sem-apoio, assento-mostra-comandante, foco-no-cancelar, hifen-duas-letras, sem-contorno-quadrado (suas); legenda-centro-uma-linha |
