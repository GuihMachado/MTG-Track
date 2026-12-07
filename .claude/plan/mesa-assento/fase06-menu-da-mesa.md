# Fase 6 — Menu da mesa reduzido

## Objetivo
Com a chave ligada, o menu da mesa fica só com o que é da mesa inteira.

## Passos
1. **`radial-menu.ts`, com a chave ligada:**
   - as fatias são Turno, Dado, Salvar, Assentos (sub "lugar e cor", unindo Assentos e Cores), Recomeçar e Encerrar;
   - Recomeçar e Encerrar ficam em lados opostos;
   - saem Vidas e Comandante.
2. **Recomeçar:** confirmação com o texto do copy deck. Volta todos à vida inicial e zera contadores, dano e turno, reusando o comando de reset atual.
3. **Turno:** a opção "Recomeçar" vira "Turno 1".
4. **Holograma:** a rosca em holograma já está commitada (`ead7b0f`). As fatias novas entram nela sem mudar o disco, os feixes nem a varredura; conferir com a chave desligada e ligada.

## Arquivos
- `src/app/pages/match/radial-menu/radial-menu.ts` + spec da geometria, se mudar
- `src/app/pages/match/match.ts`, para o comando de recomeçar

## Critérios
Ver `C6.1`, `C6.2` e `C6.3` no `plan.json`.
