# Linha de base técnica, dezembro de 2026

## Lighthouse no celular (produção)

Medido em 2026-12-07 em https://mtg-track.vercel.app, Lighthouse 12, celular emulado com rede e CPU simuladas.

| Tela | Desempenho | Acessibilidade | Boas práticas | SEO | LCP | FCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| Login (`/`) | 79 | 95 | 89 | 83 | 3,8 s | 3,0 s | 100 ms | 0,068 |
| Cadastro (`/register`) | 82 | 95 | 100 | 83 | 3,7 s | 3,2 s | 60 ms | 0,068 |
| Recuperar PIN (`/recuperar-pin`) | 87 | 94 | 100 | 82 | 3,2 s | 2,9 s | 40 ms | 0,068 |

Meta: LCP < 2,5 s e CLS < 0,1 [metrics-mtg-track.md, cadeia 7]. As três telas passam no CLS e falham no LCP.

As telas logadas não entram nesta tabela: o Lighthouse não chega a elas sem sessão. Os números delas vêm dos eventos `web_vital` de campo depois que a medição entrar em produção.

## Depois do pacote Entrada (2026-12-08)

O cabeçalho passou a nascer certo, e a carga inicial ficou só com a entrada (#26 e #30, [entrada-app.md](entrada-app.md)). As medidas são de 2026-12-08.

**Na Vercel, pelo PageSpeed Insights** (Lighthouse 13.7, celular), às 17:00:

| Tela | Desempenho | LCP | CLS |
|---|---|---|---|
| Login (`/`) | 100 | 0,8 s | 0 |
| Cadastro (`/register`) | 100 | 0,8 s | 0 |

O Lighthouse 12 desta linha de base não chegou a rodar na Vercel. O desafio de segurança dela passou a responder 403 ao navegador sem tela, e eu não o contornei. Por isso a comparação exata com a tabela acima ainda está pendente: falta rodar o Lighthouse 12 de um navegador comum, o que ficou no H.2 do plano.

**No build de produção local, com o mesmo método antes e depois.** Foi usado o Lighthouse 12, celular simulado, servido com brotli. O servidor local mede cerca de 0,9 s pior que a Vercel: a base deu 4,7 s aqui e 3,8 s lá.

| Tela | LCP antes | LCP depois | CLS antes | CLS depois |
|---|---|---|---|---|
| Login (`/`) | 4,7 s | 3,2 s | 0,068 | 0 |
| Cadastro (`/register`) | 4,7 s | 2,8 a 3,2 s | 0,068 | 0 |

- **JavaScript inicial:** 1,36 MB (324 kB comprimido) antes, 736 kB (169 kB) depois.
- **JavaScript sem uso no Login:** 105 KiB antes, 39 KiB depois.

**CLS da carga fria em cada rota.** Medido com `PerformanceObserver` no Edge sem tela, em 375x812, com cache desligado, rede de 1,6 Mb/s e CPU 4x mais lenta:

| Rota | Antes | Depois |
|---|---|---|
| `/` | 0,0694 | 0,0004 |
| `/register` | 0,0692 | 0,0002 |
| `/matchs` | 0,0007 | 0,0007 |
| `/dashboard` | 0,2838 | 0,2252 |

O que sobra no painel é o cartão "Mesa aberta", que chega com a lista de partidas (#29). Guilherme pediu para corrigir antes da virada (H.2, 2026-12-09). Com a chave ligada, o painel espera a lista. O CLS da carga fria ficou em 0,0000 nas contas qa0, qa1 e qa2, contra 0,225 com a chave desligada (servidor de desenvolvimento, mesmo método). Quem ainda não tem playgroup passou a ver 0,059 no painel, que antes era 0. Isso acontece porque a primeira tela supõe um playgroup com gente.

## Problemas encontrados

### Contraste abaixo do mínimo nos dois textos mais apagados

O texto tênue (`--text-faint`, #5A5470) sobre o fundo (#06050B) tem contraste de 2,83:1, e o texto sutil (`--foreground-subtle`, #6B6483) tem 3,65:1. O mínimo da WCAG 2.2 AA para texto comum é 4,5:1 (critério 1.4.3).

No login e no cadastro, isso atinge:
- os rótulos dos campos em caixa alta (10 px, `label-caps`);
- os textos de ajuda embaixo dos campos (12 px);
- o botão de mostrar o PIN (12,5 px);
- a linha de rodapé (13,5 px).

Os dois tokens são usados no app inteiro (rótulos de grupo, placeholders, metadados de lista), então a falha se repete fora destas telas.

### O aviso de colar no campo de PIN

O Lighthouse aponta o campo de PIN (`input-otp`) como um campo que impede colar. O campo cancela o evento nativo e cola por conta própria: "98 76 54" colado vira 987654. O campo também usa `autocomplete="one-time-code"` e teclado numérico. O aviso fica na nota de boas práticas, sem efeito para quem usa.

### Carregamento

- **JavaScript sem uso no primeiro carregamento:** cerca de 120 a 134 KiB por tela.
- **CSS sem uso:** 15 a 31 KiB.
- **Imagens fora de formato moderno:** cerca de 10 KiB.
- **O LCP é um parágrafo de texto** (a frase sob o título), não uma imagem, então o atraso vem do JavaScript e da fonte, não da mídia.
- **`robots.txt`:** retorna 37 erros de formato.
- **Descrição:** falta a `meta description`.

## Valores fora do sistema de design (código)

O detector do Impeccable leu `src/` em 2026-12-07 contra o DESIGN.md e encontrou 383 valores literais em 107 arquivos:

| Tipo | Ocorrências |
|---|---|
| Tamanho de fonte fora da escala tipográfica | 213 |
| Cor escrita direto, sem token | 110 |
| Raio fora da escala de raios | 60 |

Todos são avisos, não erros. Eles pesam na Etapa 2: cada valor literal é um lugar que o novo sistema visual não alcança pela troca de tokens.

## Ainda sem medida

- **Métricas de uso** (cadeias 1 a 7 de metrics-mtg-track.md): dependem da medição anônima em produção por duas semanas.
- **Leitor de tela, teclado e alvo de toque nas telas logadas:** entram na Fase 1 (`/include` e `/evaluate`).
- **Telas logadas no Lighthouse:** dependem de sessão; entram pelos eventos de campo.
