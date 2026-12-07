# Inspeção humana — mesa centrada no assento

Tudo em `pr/images/`. Os prints `app-*` estão em retrato (375×812 @2x). Os rascunhos `rascunho-*` são as telas de `docs/ux/wireframes-mesa-assento.html` em paisagem (812×375). Os prints são da mesa já deitada: gire mentalmente 90°.

## H.1 — prints contra os rascunhos

| Item | Tela | Print do app | Rascunho | Veredito do sub-agente limpo |
|---|---|---|---|---|
| C3.2 | Histórico: "Sem vencedor · fora do ranking" no cartão e no detalhe | `app-historico-sem-vencedor.png` | `rascunho-painel-sem.png` | Aprovado com ressalva. Resíduo: título do cartão truncado e fundo tingido pela cor do deck (H.2) |
| C4.5 | Assento em vida, mesa de 4 | `app-assento-vida-4.png` | `rascunho-vida.png` | Aprovado com ressalva. O cabeçalho desvia da ficha do centro. Resíduo: nome do jogador longo com reticências (H.2) |
| C4.6 | Mesa de 6, sem nome do jogador | `app-assento-vida-6.png` | `rascunho-seis.png` | Aprovado com ressalva. Resíduo: nos dois assentos do meio, o nome do comandante quebra em duas linhas (H.2) |
| C4.7 | Assento em contador | `app-assento-contador.png` | `rascunho-contador.png` | Aprovado |
| C5.2 | Dano de comandante | `app-assento-comandante.png` | `rascunho-comandante.png` | Aprovado com ressalva. − e + reforçados na rodada 1. Resíduo: a variação é uma pílula ao lado do número, no formato curto "+6" (H.2) |
| C5.4 | Assento fora (vida 0 e por comandante) | `app-assento-fora.png`, `app-assento-fora-comandante.png` | `rascunho-fora.png` | Aprovado com ressalva. "FORA" e o motivo corrigidos na rodada 1 |
| C6.1 | Menu da mesa (chave ligada e desligada) | `app-menu-da-mesa.png`, `app-menu-chave-desligada.png` | `rascunho-menu.png` | Aprovado com ressalva. Recomeçar e Encerrar ficam a duas fatias uma da outra, como no rascunho. O subtítulo de Salvar muda conforme a chave (H.2) |
| C7.1 | Escolher o vencedor | `app-escolher-vencedor.png` | `rascunho-vencedor.png` | Aprovado com ressalva. Resíduo: o painel "Quem venceu?" cobre parte dos nomes dos vizinhos (H.2) |
| C7.2 | Confirmar a vitória no assento | `app-confirmar-vitoria.png` | `rascunho-confirmar.png` | Aprovado. Nome cortado e fundo vazando corrigidos na rodada 1 |
| C7.3 | Fechar sem vencedor | `app-fechar-sem-vencedor.png` | `rascunho-sem-vencedor.png` | Aprovado com ressalva. O peso dos botões foi corrigido na rodada 1 |
| C8.1 | Abrir sem rede: mesa com o ponto de "não salvo" | `app-abrir-sem-rede.png` | `rascunho-offline.png` | Aprovado |
| C8.2 | Sem conexão: "Tentar de novo" e "Ir ao painel" | `app-sem-conexao.png` | `rascunho-abrir-sem-rede.png` | Aprovado com resíduo. Hierarquia corrigida na rodada 1. Falta o ícone (i) (H.2) |

Também há prints extras: `app-recomecar.png` × `rascunho-recomecar.png`, `app-rosca-abrindo-*` e `app-mesa-chave-desligada*.png` (a mesa antiga intacta).

## Respostas da inspeção (2026-12-07) e prints novos

| Origem | Resposta | O que mudou | Print novo |
|---|---|---|---|
| C3.2 | Partida sem vencedor é descartada, sem cartão | API tira a partida das listas; copy fala em descartar | `app-historico-sem-descartada.png` (as três sem vencedor de Ana somem) |
| C4.5/C4.6 | Só o primeiro nome do comandante | Mesa de 5 e 6: "Atraxa", "Meren", "Edgar"… | `app-assento-vida-5-primeiro-nome.png` |
| C5.2 | Comportamento esperado | — | — |
| C6.1 | Aprovado | — | — |
| H.3 vida | Vida negativa; dano de comandante não | Vida passa de 0 (passo de 5, dano de comandante); fora mostra "Vida −2" | — |
| H.3 Recomeçar | Fecha a atual e abre nova com os mesmos jogadores e decks | Nova partida, mesma ordem e cores, relógio do zero | — |
| H.3 logout | Sobreviver | Confirmação de saída avisa que o resultado fica guardado | — |
| Borda de modo | Mais fina e colorida por contador | 2px; veneno verde, energia azul, experiência violeta, tesouro ouro, radiação laranja; comandante segue vermelho | `app-card-contadores.png`, `app-card-contador-radiacao.png`, `app-card-contador-comandante.png` |

## H.T — toque e deslize no celular real

1. No próprio celular, abra o app de produção (Vercel), logado, com **`?mesa=nova`** no endereço, por exemplo `/play?mesa=nova`. O front com a mesa nova já está publicado atrás da chave. O `?mesa=nova` fica gravado no aparelho e vale até você abrir com `?mesa=antiga`. Antes da virada, a API de produção ainda não fecha partida sem vencedor: no H.T, encerre **com** vencedor, ou encerre a partida de teste pela mesa antiga.
2. Abra uma partida de **4** e outra de **6** (Nova partida). A mesa abre deitada.
3. Em cada assento, toque rápido várias vezes no lado direito (+1) e no esquerdo (−1). Nenhum toque pode se perder nem contar em dobro.
4. Segure um lado: o primeiro passo de 5 sai em cerca de 0,45 s, depois um passo a cada 0,6 s.
5. Deslize na direção do jogador: o assento troca para veneno, energia e os demais contadores, e um deslize a mais volta para vida. Toque nos lados no modo de contador.
6. Deslize de lado: o assento troca para o dano de cada comandante. Toque − e + (o + tira 1 de vida junto).
7. **O que anotar:** todo toque que virou deslize, todo deslize que virou toque, toda troca de modo que não foi pedida e todo toque perdido. Anote em qual assento (de cima ou de baixo, no meio na mesa de 6) e em qual modo.
8. Com dois dedos ao mesmo tempo em assentos diferentes, cada assento responde só ao próprio dedo.
9. Problema vira fase de correção antes da virada. A folga de toque (10 px) e o limiar de deslize (36 px) ficam em `src/app/pages/match/life-grid/seat-gesture.ts`.

## H.4 — virada (só Guilherme)

1. Rodar no banco de **produção** o arquivo `MTG/db/2026-12-07-partida-encerrada.sql`. Ele é idempotente: adiciona `closed_at` e preenche as partidas que já têm vencedor.
2. No MTG, rodar `npm run db:check` contra produção e conferir que `matches.closed_at` existe.
3. `git -C MTG push origin master`, que publica o commit `edc5d14` e os que vierem da revisão. Esperar o Render publicar e conferir de fora (ex.: `GET /match/<id>` devolve `closedAt`).
4. No MTG-ui, trocar `mesaAssento: false` para `true` em `src/environments/environment.prod.ts`, commitar (`Mesa: virada da mesa centrada no assento`) e dar push. A Vercel publica.
5. Em produção: encerrar uma partida real **com** vencedor e outra **sem** vencedor. Conferir o histórico (marca "Sem vencedor · fora do ranking"), o ranking (só a com vencedor) e o detalhe.
6. H.5: promover `closed-at` e `finish-idempotente` (e `sessao-expirada-guarda-mesa`) a `docs/decisions.md`.
7. H.6: remover `.claude/plan/mesa-assento/` num commit `Chore:`.
