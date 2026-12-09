# Inspeção humana: Painel, Partidas e Coleção

As fases 1 a 8, a documentação, a revisão e a correção pós-review estão feitas e pushadas. A chave `painelPartidas` continua **desligada em produção**.

Para ver a versão nova no seu celular antes da virada, abra o app com `?painel=nova`, por exemplo `https://mtg-track.vercel.app/matchs?painel=nova`. A escolha fica guardada só nesse aparelho. Para voltar, use `?painel=antiga`.

## Commits
| Repo | Commit | O que entrou |
|---|---|---|
| MTG | 6aca96a | Fase 2: `?offset`, `?result` e `?commander` em `GET /match/user/:userId`. A resposta continua sendo uma lista. |
| MTG-ui | 1a153aa | Fase 1: a chave `painelPartidas`. |
| MTG-ui | 8da2e44 | Plano: fase 2 concluída. |
| MTG-ui | 81f7b03 | Fase 3: o Painel pede só o que mostra (fora da chave). |
| MTG-ui | 94f4959 | Fase 4: Partidas em páginas de 20, com "Mostrar mais" e filtros na API. |
| MTG-ui | c2c2fee | Fase 5: a grade da Coleção em lotes de 60 (fora da chave). |
| MTG-ui | 46a33b4 | Fase 6: Painel sem partida encerrada e placar por extenso. |
| MTG-ui | 6f31de5 | Fase 7: plural e iniciais com emoji (fora da chave). |
| MTG-ui | df71ae4 | Fase 8: seletor de deck, linha de partida e Encerrar partida. |
| MTG-ui | f70ef97 | Documentação, backlog, roteiro e decisões. |
| MTG-ui | 09d1021 | Correção pós-review: a folga da grade e a rolagem de Partidas no desktop. |
| MTG | 7c0f9b3 | H.3.3: `?deck=<uuid>` no histórico e `deckId` em `recent-decks`. |
| MTG-ui | 4bc7a6f + seguinte | H.3.3: o placar do Deck da vez conta pelo deck (atrás da chave); o pedido mais novo do placar vence (revisão). |

## H.1: prints contra os rascunhos (375x812)
Os rascunhos estão em `docs/ux/wireframes-painel-partidas-colecao.html`, com uma cópia em `pr/images/rascunho-*.png`. Em todos os casos, o veredito é de um sub-agente de contexto limpo.

| Critério | Print | Tela do rascunho | Veredito do agente |
|---|---|---|---|
| C4.1: Partidas com Mostrar mais | `images/app-partidas-mais.png`, `app-partidas-carregando.png`, `app-partidas-fim.png` | "Partidas com Mostrar mais" (`rascunho-partidas.png`) | **APROVADO.** Botão secundário na largura da lista, textos exatos, fim apagado e centrado. |
| C6.1: Painel vazio | `images/app-painel-vazio.png`, `app-painel-so-aberta.png`, `app-painel-vazio-desktop.png` | "Painel sem partida encerrada" (`rascunho-painel-vazio.png`) | **APROVADO.** A quebra "para / ver" foi corrigida com `text-wrap: balance`. A frase da lista vazia diferente do rascunho é o R2. |
| C8.1: seletor de deck | `images/app-seletor-deck.png` | "Seletor de deck na Nova partida" (`rascunho-deck.png`) | **APROVADO.** Nome sozinho na linha 1 (até 2 linhas); pips e comandante ou "de {dono}" na linha 2. O agente achou pouco o "DE M…" com um nome de 43 letras: é o R3. |
| C8.3: Encerrar partida | `images/app-encerrar-partidas.png` | "Encerrar partida em Partidas" (`rascunho-encerrar.png`) | **APROVADO.** "Encerrar partida" no botão escuro, Cancelar discreto, diálogo dentro de 375 px. A dúvida sobre o raio do botão é o R4. |

Prints extras: `app-linha-partida.png` (C8.2, "de {dono}" cortado primeiro), `app-ranking-1-jogo.png` e `app-inicial-emoji-perfil.png` (C7).

### Prints, lado a lado com o rascunho
O rascunho é só estrutura, em cinza e sem estilo. O que se compara é a ordem, o corte e o texto.

#### C4.1: Partidas com Mostrar mais
| Rascunho | Topo | Mostrar mais | Carregando… | Fim da lista |
|---|---|---|---|---|
| <img src="images/rascunho-partidas.png" width="260" alt="rascunho-partidas.png"> | <img src="images/app-partidas-topo.png" width="220" alt="app-partidas-topo.png"> | <img src="images/app-partidas-mais.png" width="220" alt="app-partidas-mais.png"> | <img src="images/app-partidas-carregando.png" width="220" alt="app-partidas-carregando.png"> | <img src="images/app-partidas-fim.png" width="220" alt="app-partidas-fim.png"> |

#### C6.1: Painel sem partida encerrada
| Rascunho | Sem partida | Só mesa aberta |
|---|---|---|
| <img src="images/rascunho-painel-vazio.png" width="260" alt="rascunho-painel-vazio.png"> | <img src="images/app-painel-vazio.png" width="220" alt="app-painel-vazio.png"> | <img src="images/app-painel-so-aberta.png" width="220" alt="app-painel-so-aberta.png"> |

Desktop (1280x800):

<img src="images/app-painel-vazio-desktop.png" width="640" alt="app-painel-vazio-desktop.png">

#### C8.1: seletor de deck na Nova partida
| Rascunho | Seletor aberto |
|---|---|
| <img src="images/rascunho-deck.png" width="260" alt="rascunho-deck.png"> | <img src="images/app-seletor-deck.png" width="220" alt="app-seletor-deck.png"> |

#### C8.3: Encerrar partida em Partidas
| Rascunho | Diálogo |
|---|---|
| <img src="images/rascunho-encerrar.png" width="260" alt="rascunho-encerrar.png"> | <img src="images/app-encerrar-partidas.png" width="220" alt="app-encerrar-partidas.png"> |

#### Extras
| C8.2: linha de partida | C7: Ranking "1 jogo" | C7: inicial com emoji |
|---|---|---|
| <img src="images/app-linha-partida.png" width="220" alt="app-linha-partida.png"> | <img src="images/app-ranking-1-jogo.png" width="220" alt="app-ranking-1-jogo.png"> | <img src="images/app-inicial-emoji-perfil.png" width="220" alt="app-inicial-emoji-perfil.png"> |

## H.2: resíduos
**Respostas de Guilherme (2026-12-09):**
- R1: o 6aca96a está Live no Render.
- R2, R3 e R4 ficam como estão, sem mudança de código.

- **R1: confirmar o deploy da API no Render.** Confira no painel do Render que o deploy do MTG **6aca96a** está *Live*.
  - De fora só se vê o 401 da rota, que já existia antes.
  - O Painel (fase 3) foi provado igual contra uma API que ignora os parâmetros novos, então funciona com qualquer uma das duas.
  - Partidas, com a chave ligada, **precisa** da API nova. Por isso, confirme antes da virada.
- **R2: frase da lista vazia no Painel.** O rascunho do Painel vazio mostra "As partidas aparecem aqui quando a primeira mesa terminar", mas essa frase não está na tabela Textos. Ficou o texto de hoje, "Nenhuma partida ainda. Que tal começar uma?". A tabela ganha a frase?
- **R3: nome de dono muito longo no seletor.** Com um nome de dono de 43 letras, a pílula "de {dono}" no gatilho do seletor mostra só "DE M…", porque divide a linha com 5 pips. O corte é o que foi pedido. A pílula desce para uma linha própria, ou fica assim?
- **R4: raio do botão Encerrar.** O botão de confirmar do Encerrar usa `btn-primary` com raio de 14 px, como os outros botões de diálogo, e não a pílula de raio cheio de "Começar partida". A "pílula escura" do #42 pede o raio cheio?

## H.3: decisões de negócio levantadas na revisão
**Respostas de Guilherme (2026-12-09):**
- **1:** fica como está (volta às 20).
- **2:** aceita o teto de 50.
- **3:** o placar passa a contar **pelo deck** (`deck_id`).

A resposta 3 virou a fase `placar-por-deck`. A API ficou em MTG **7c0f9b3** e o front, atrás da chave, no commit abaixo. Essa API ainda precisa aparecer como Live no Render antes da virada. Com a chave ligada e a API anterior, o Painel continua contando pelo comandante, sem erro.

1. **Encerrar em Partidas recarrega só a primeira página.** Quem já tinha aberto 60 partidas volta a ver 20 depois de encerrar uma mesa pela lista, e perde a posição.
   - Opção A (como está): volta às 20 mais recentes, onde a partida encerrada aparece.
   - Opção B: recarregar o mesmo tamanho que já estava aberto.
2. **A Sequência tem teto de 50.** Quem tem mais de 50 vitórias seguidas vê "50 vitórias", porque a API entrega no máximo 50 por pedido. Aceita o teto?
3. **O placar do Deck da vez compara o comandante pela grafia exata.** "Édgar Markov" e "edgar markov" não somam juntos, enquanto as Estatísticas e a API ignoram acento e caixa. Isso já existia antes do pacote. Vira follow-up no backlog?

## H.4: virada (script)
**Feita em 2026-12-09:**
- O PR #13 foi mesclado em afe150c.
- O bundle da Vercel já sai com `painelPartidas:!0`.
- Falta o toque em "Mostrar mais" no celular.

1. Confirme no Render que o MTG **7c0f9b3** (placar por deck) está *Live*. O 6aca96a já foi confirmado.
2. Em `MTG-ui/src/environments/environment.prod.ts`, troque `painelPartidas: false` por `painelPartidas: true` e atualize o comentário: "ligada na virada de AAAA-MM-DD (H.4 do plano painel-partidas)".
3. Na pasta MTG-ui: `git commit -am "Feat: liga painelPartidas em produção (virada do plano painel-partidas)"` e `git push origin master`.
4. Espere a Vercel publicar. Em seguida, confira o bundle de produção:
   - abra o app numa janela anônima, sem `?painel=`;
   - entre em Partidas: a lista abre com 20 e mostra "Mostrar mais";
   - na aba Rede, o pedido é `GET /match/user/<id>?limit=21&offset=0`.
5. No celular, apague a escolha do aparelho com `?painel=nova` ou limpando o site. Depois, abra Partidas, toque em "Mostrar mais" e confira que chegam mais 20.
6. Não há SQL. A API subiu na fase 2.

## H.5: ledger
O `docs/decisions.md` já tem:
- as duas decisões de Guilherme de 2026-12-09 ("Mostrar mais" com filtros na API e o Painel com traço);
- a aprovação do pacote;
- duas decisões do agente: o contrato do histórico e o que fica atrás da chave.

Todas estão com status `active`. As outras decisões do agente estão em `plan.json` → `decisions`.

## H.6: limpeza
Depois da virada, remova `.claude/plan/painel-partidas/` num commit `Chore:`. A chave `painelPartidas` e o caminho antigo podem sair do código no mesmo dia, como nos pacotes anteriores.
