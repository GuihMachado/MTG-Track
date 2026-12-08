# Fase 5 — Textos

## Objetivo
Aplicar a mudança 3 de `docs/ux/entrada-app.md`, só com a chave ligada.

## Passos
1. **Login:** com a chave ligada, a assinatura vira "grátis · sem anúncios" em 12px. Desligada, fica como hoje.
2. **Cadastro:** o placeholder vira "Como te chamam na mesa".
3. **Varredura de "Email"/"email"** no texto visível:
   - Procurar em todos os templates e nas strings de TS que aparecem na tela (notificações, `validation-messages.ts`, descrições).
   - Fora da varredura: atributos (`type="email"`, `autocomplete`, `inputmode`, `id`), nomes de campo e chaves.
   - Trocar por "E-mail", ou "e-mail" no meio da frase.
   - A troca fica atrás da chave. Escolha a técnica e registre a escolha (por exemplo, um texto por chave em cada lugar).
4. **Provas:** `C5.1` a `C5.3`.

## Arquivos
- `src/app/pages/login/login.html`, `.css`
- `src/app/pages/register/register.html`
- `src/app/pages/profile/profile.html`, `pages/invite/invite.html`, `pages/recover-pin/recover-pin.html`
- `src/app/pages/login/login.ts` e os demais arquivos que a varredura encontrar

## Critérios
Ver `C5.1`, `C5.2` e `C5.3` no `plan.json`.
