# Mesa: leitura e acessibilidade — contexto e arquitetura

## Contexto
A mesa centrada no assento está em produção desde 2026-12-07. A conferência do backlog contra o código (`docs/ux/backlog.md`, "Situação em 2026-12-07") deixou alguns itens da mesa abertos ou só em parte. Guilherme aprovou em 2026-12-08 um pacote com seis mudanças, descrito em `docs/ux/mesa-leitura.md`, com rascunhos em `docs/ux/wireframes-mesa-leitura.html`:
1. o submenu Cor na ordem dos lugares;
2. texto legível;
3. foco pelo teclado;
4. resposta ao toque;
5. a fatia Gestos, com o painel "Gestos da mesa";
6. Salvar dizendo "a cada 10 min".

O pacote mexe só no front. Não tem API nem SQL.

**Resultado esperado:**
- todo texto da mesa tem pelo menos 12 px;
- quem joga com teclado não perde o foco;
- a rosca responde no toque;
- quem não conhece os gestos encontra a explicação no menu.

## Decisões travadas
As decisões desta feature estão no `decisions` do `plan.json`:
- **Humanas, que são fixas:**
  - `pacote-aprovado`;
  - `sem-vez`;
  - `gestos-so-no-menu`;
  - `rosca-nao-vira`;
  - `sem-leitor-de-tela`.
- **Inferidas, que podem ser reabertas com motivo:**
  - `chave-mesa-leitura`;
  - `ordem-pelo-grid`;
  - `anel-por-modalidade`, de projeto: vai ao ledger no `H.5`;
  - `foco-preso-com-cdk`;
  - `painel-gestos-no-match`;
  - `pictogramas-gestos`.

O ledger do projeto é `docs/decisions.md`. Estas entradas estão `active` e valem aqui:
- feature de várias fases sobe na master atrás de uma chave desligada;
- a mesa é desenhada para o celular na horizontal;
- o assento não mostra setas nem nomes de outros comandantes;
- as quatro decisões de 2026-12-08 (vez, gestos, rosca, leitor de tela);
- a aprovação deste pacote.

**Fork emergente:** uma decisão que surgir durante a execução e não estiver prevista é registrada, nunca tomada em silêncio:
- se for local, vai ao `decisions` do `plan.json`, com `source: "inferred"` e `scope` igual ao id da fase;
- se valer para features futuras, vai também ao `docs/decisions.md`.

## Arquivos relevantes
- **Chave:**
  - `src/environments/environment.ts` e `environment.prod.ts`, com `mesaAssento` e `montarMesa` já `true`;
  - molde: `src/app/pages/match/mesa-assento.flag.ts` e o spec dele.
- **Rosca:** `src/app/pages/match/radial-menu/`.
  - `radial-menu.ts`:
    - `novaRootSlices()`;
    - `saveSubNova()`, hoje "não salvo";
    - a vista `colors`, hoje `this.seats().map(...)`, na ordem da lista;
    - `layout()` e `cut(label, MAX_LABEL = 13)`;
    - `escape()`;
    - o tipo `TableCommand`.
  - `radial-menu.html`:
    - as fatias são `path.slice` com `tabindex=0`;
    - o centro é `g.center`;
    - o valor do centro é `text.value` com `.long`.
  - `radial-menu.css`:
    - `.sub` 10px e `.caps` 9.5px;
    - anel só em `@media (pointer: fine)`;
    - não há `:active`.
  - `radial-geometry.ts`: `slicePath` e `labelPoint`.
- **Centro da mesa:** `src/app/pages/match/life-grid/table-hub/`.
  - `table-hub.ts`: o botão `.hub`, para onde o foco volta.
  - `table-hub.css`:
    - `.caps` "TURNO" em 7px;
    - o anel é escondido em `pointer: coarse`;
    - `.hub:active` já afunda.
- **Assento:** `src/app/pages/match/life-grid/`.
  - `grid-layout.ts`: `seatSlots`, `SeatOrientation` e `lifeFontSize`.
  - `life-grid.ts`:
    - `dense` (5 ou 6 assentos);
    - `buildBadges`.
  - `life-grid.html`:
    - `.nv-num`;
    - `.nv-badges` e `.nv-badge`.
  - `seat-nova.css`:
    - `.nv.dense .nv-sub` 11px;
    - `.nv-cmd` e `.nv-title` com `max(11px, …)`;
    - `.nv-badge`.
  - `life-grid.css`: `.tap:focus-visible` e `.chip:focus-visible`, escondidos em `pointer: coarse`.
- **Mesa:** `src/app/pages/match/`.
  - `match.ts`:
    - `menuSeats`;
    - `onCommand`;
    - `roll('first')`, que devolve o nome inteiro;
    - `restartAsk`;
    - `ending`;
    - `startEnding`;
    - `askNoWinner`.
  - `match.html`: os painéis do centro.
    - `restartAsk`;
    - `ending` → `end-hub` ("Quem venceu?") e `noWinner` ("Fechar sem vencedor?");
    - o molde `.restore-veil` + `section.restore.plate-high`.
- **Ícones:** `src/app/shared/icons/mtg-icons.ts` (`MTG_ICON_PATHS`), que não tem ícone de gesto.
- **CDK:** `@angular/cdk` ^20.2.14 está no `package.json`, e `@angular/cdk/a11y` traz o `FocusTrap`.
- **Desenho:**
  - `docs/ux/mesa-leitura.md`: as mudanças, os estados e a tabela **Textos**, de onde sai todo texto novo;
  - `docs/ux/wireframes-mesa-leitura.html`: as telas `scr-mesa`, `scr-rosca` ("Rosca com Gestos"), `scr-gestos` e `scr-seis`.

## Arquitetura alvo
- **`MesaLeituraFlag`** em `src/app/pages/match/mesa-leitura.flag.ts`, no molde de `MesaAssentoFlag`:
  - a função pura é `readMesaLeitura`;
  - a chave do `localStorage` é `mesa-leitura`;
  - o parâmetro é `?leitura=`.
  - Os componentes da mesa leem `ligada()`. O CSS novo fica atrás de uma classe no host, `.leitura`, aplicada só com a chave ligada, para que nada mude com ela desligada.
- **Ordem dos lugares:** a função pura `seatClockOrder(count)` em `grid-layout.ts`, com spec. A vista `colors` da rosca ordena `seats()` por ela, quando a chave está ligada.
- **Rosca:**
  - a fatia `gestures` entra entre `dice` e `save`;
  - `saveSubNova()` devolve "a cada 10 min" sem `savedAt`;
  - `TableCommand` ganha `{ kind: 'gestures' }`;
  - `match.ts` fecha a rosca e abre o painel.
  - Os rótulos passam a ser cortados pela largura, medida com `getComputedTextLength()` no navegador e com `cut()` como reserva no SSR. O centro mostra o nome em até 2 `tspan` antes de cortar.
- **Painel Gestos:** um signal `gesturesOpen` em `match.ts`, com uma `section.restore.plate-high` em `match.html`:
  - título e seis linhas, cada uma com pictograma;
  - o botão Entendi.
  - O véu fecha, e o Escape também fecha.
- **Texto legível:** só sob `.leitura`.
  - piso de 12px no centro, nas fatias e no cabeçalho denso;
  - `.nv-num` encolhe conforme o tamanho do texto: um fator para 4 caracteres ou mais e para o sinal negativo;
  - os selos têm `max-height` de 2 linhas, e `buildBadges` (ou um computed de vista) corta e acrescenta o selo `+N`.
- **Foco:**
  - um utilitário de modalidade (`input-modality.ts`) grava `data-input="keyboard"` no `<html>` com Tab, setas, Enter e Espaço, e tira a marca no `pointerdown`;
  - o anel da mesa usa `:root[data-input='keyboard'] … :focus-visible`;
  - o `FocusTrap` do CDK fica na rosca e nos painéis, e o foco volta ao `.hub`.
- **Toque:** `.slice:active` e `.center:active` com `scale` e `fill`, e `transform-box: fill-box` no SVG. Com movimento reduzido, só o `fill` muda.

## Riscos
- **Toque longo no Android casa `:focus-visible`:** é por isso que o anel some hoje em `pointer: coarse`. A modalidade por evento resolve, e C5.3 prova os dois lados.
- **Sete fatias estreitam o anel:** "Recomeçar" e "Assentos" com apoio podem não caber. Isso é medido em C2.4. Se não couber, a correção é encolher o ícone, nunca o texto abaixo de 12px.
- **Orçamento de CSS por componente:** `table-hub` mora fora da `life-grid` justamente por isso. Se a folha da `life-grid` estourar, o CSS novo vai para `seat-nova.css` ou para uma folha nova, e `npm run build` precisa continuar sem aviso novo.
- **`scale` em SVG:** sem `transform-box: fill-box` e `transform-origin: center`, a fatia afunda em direção ao canto do `viewBox`.
- **Foco preso e os assentos de "Venceu?":** em Quem venceu? a escolha acontece nos assentos, então a armadilha precisa incluí-los, ou o painel deixa de prender o foco. C5.2 registra o que for decidido.
- **`ng test` trava com `ng serve` rodando:** pare o preview antes.

## Validação global
Ver `globalValidation` no `plan.json`.
