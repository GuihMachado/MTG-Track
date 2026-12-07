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
