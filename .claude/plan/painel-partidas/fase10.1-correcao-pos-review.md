# Fase 10.1 — Correção pós-review (ciclo 1)

## Objetivo
Corrigir os dois achados técnicos da revisão por contexto novo (`pr-review-guiado --as-phase`) sobre o diff `fe1ee55..HEAD` (MTG-ui) e `621cbe5..HEAD` (MTG). A API não teve achado.

## Achados e passos de correção

### RV1.1 — A folga de 600px da grade da Coleção não vale (baixa/média)
- **Onde:** `src/app/pages/collection/collection.ts:250-256`.
- **Defeito:** o `IntersectionObserver` é criado sem `root`, ou seja, com o viewport do documento como raiz, e com `rootMargin: '600px 0px'`. Só que a grade (`.viewport.tiles`, `overflow-y: auto` em `collection.css:144-164`) rola por dentro. O `rootMargin` só alarga o retângulo da raiz. Quem corta a sentinela é a borda do contêiner com overflow, e essa não ganha folga nenhuma.
- **Cenário:** grade com 300 cartas no celular. A pessoa rola a grade até a última linha do lote 1. O próximo lote só entra quando a sentinela de 1px aparece dentro da grade, ou seja, já no fim. A rolagem para, 60 cartas novas aparecem e as artes carregam só nesse momento. A antecipação de 600px que o comentário promete não acontece. A evidência do C5.1 ("rolar até o fim → 120") é coerente com isso.
- **Correção:** use o contêiner da grade como raiz. Crie, ou recrie, o observador dentro do `effect` que já lê `gridSentinel()`, com `root: this.gridTiles()?.nativeElement` e o mesmo `rootMargin: '600px 0px'`. Desconecte o anterior ao recriar e no `DestroyRef`. Sem `gridTiles`, porque a vista está em lista, não observe nada.

### RV1.2 — Voltar do detalhe no desktop faz a lista pular para uma posição velha (baixa)
- **Onde:** `src/app/pages/matches/matches.ts:147-157`.
- **Defeito:** a rolagem só é gravada no `NavigationStart` quando o detalhe ainda não está aberto, mas é restaurada sempre que `childActive()` volta a `false`. No desktop (≥1024px), a lista continua visível e rola com a janela enquanto o detalhe está aberto (painel sticky, `matches.css:94+`). O valor gravado fica velho.
- **Cenário:** desktop, chave ligada. Abra a partida A com a lista em `scrollY=500`. Role a lista até 1500 e toque na partida B: o detalhe continua aberto, então nada é gravado. Feche o detalhe (voltar → `/matchs`). A janela salta para 500, longe de onde a pessoa estava.
- **Correção:** só restaure quando a lista estava de fato escondida, isto é, no celular (`matchMedia('(max-width: 1023px)')`, o mesmo corte do CSS). Uma alternativa é gravar `listScroll` somente nessa condição e zerá-lo (`null`) depois de restaurar. No desktop, não mexa na rolagem.

## Arquivos
- `src/app/pages/collection/collection.ts`
- `src/app/pages/matches/matches.ts`

## Critérios
Ver `RV1.1` e `RV1.2` no `plan.json`.
