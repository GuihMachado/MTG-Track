# Fase 4 — Erro da API escrito na tela de entrada

## Objetivo
Mudança 2 de `docs/ux/entrada-app.md`, só com a chave ligada.

## Passos
1. **Componente `app-form-error`** em `src/app/shared/forms/`:
   - entradas: título e ajuda opcional;
   - `role="alert"`;
   - estilo dos erros de campo da entrada, com `text-danger` no título.
2. **Login.** Com a chave ligada, o `error` do subscribe:
   - preenche um signal `apiError` com `notify.messageFrom` e o mesmo `byStatus` 401;
   - usa como ajuda o texto "Recebeu o PIN por e-mail? Ele vale 24 horas e só uma vez.";
   - não chama `notify.apiError`.
   - As casas do PIN continuam limpas.
3. **Mesmo padrão em Criar conta, Recuperar PIN e Criar PIN**, com os fallbacks de hoje.
   - Em Criar PIN, os avisos de tempo esgotado e de convite inválido continuam como estão.
4. **Limpar `apiError`:**
   - no `valueChanges` do formulário;
   - no início de cada envio.
5. **Linha acima do botão principal** de cada tela, como nos rascunhos.
6. **Provas:**
   - 401, 429 e falta de rede;
   - uma falha forçada em cada tela;
   - a chave desligada.

## Arquivos
- `src/app/shared/forms/form-error.ts` (novo)
- `src/app/pages/login/login.ts`, `.html`
- `src/app/pages/register/register.ts`, `.html`
- `src/app/pages/recover-pin/recover-pin.ts`, `.html`
- `src/app/pages/set-pin/set-pin.ts`, `.html`

## Critérios
Ver `C4.1` a `C4.5` no `plan.json`.
