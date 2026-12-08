# Fase 6 — Botões no toque e sensação de app instalado

## Objetivo
Mudanças 4 e 6 de `docs/ux/entrada-app.md`, com a chave ligada.

## Passos
1. **Botões**
   - Em `styles.css`, sob `html.entrada-nova`, `[hlmBtn]:active` e os botões principais da entrada ganham `scale: 0.97`, com transição curta e os tokens `--motion-ease-*`.
   - Com movimento reduzido não há `scale`, só a cor do fundo muda.
   - Sem outline.
   - Confira na mesa e na Nova partida que nada salta.
2. **Trava de rolagem**
   - Criar `src/app/shared/screen/scroll-lock.ts` com `lock()` e `unlock()`. Um contador cuida das folhas empilhadas.
   - Guardar `scrollY` ao travar e devolvê-lo ao destravar.
   - Usar `overscroll-behavior: contain` na folha.
   - Chamar a trava nas seis folhas: `lend-sheet`, `quick-deck-sheet`, `change-pin-sheet`, `create-sheet`, `paste-invite-sheet` e `filters-sheet`.
   - Tudo isso só com a chave ligada.
3. **Seleção:** sob `html.entrada-nova`, a linha de `match-card` ganha `user-select: none` e `-webkit-touch-callout: none`.
4. **Teclado**
   - `enterkeyhint` em Entrar, Criar conta e Recuperar PIN: `next` nos campos do meio, `go` ou `send` no último.
   - No `input#delete-name` de `manage-dialog.html`: `autocorrect="off"`, `autocapitalize="none"` e `spellcheck="false"`.
   - Os atributos podem ficar fora da chave, porque não mudam nada que se veja. Registre a escolha.
5. **Provas:** `C6.1` a `C6.5`, em emulação de celular.

## Arquivos
- `src/styles.css`
- `src/app/shared/screen/scroll-lock.ts` (novo) + spec
- As seis folhas listadas no passo 2
- `src/app/shared/match-card/match-card.component.css`
- `src/app/pages/login/login.html`, `register/register.html`, `recover-pin/recover-pin.html`
- `src/app/pages/playgroup/manage/manage-dialog.html`

## Critérios
Ver `C6.1` a `C6.5` no `plan.json`.
