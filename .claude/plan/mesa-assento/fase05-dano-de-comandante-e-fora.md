# Fase 5 — Assento: dano de comandante e fora

## Objetivo
Construir o modo de dano de comandante no assento atingido e o estado fora com volta ao jogo.

## Passos
1. **Aplicação do dano** (`commander-damage.ts` + o handler em `match.ts`):
   - um ajuste de ±N muda o dano daquele comandante e a vida no mesmo gesto;
   - o dano não fica negativo;
   - segurar aplica 5;
   - desfazer devolve dano e vida juntos.
2. **Visual do modo:**
   - arte do comandante de origem como fundo;
   - nome dele e "de <jogador>";
   - dano total grande;
   - − na zona esquerda e + na direita de quem senta;
   - variação "+N" ou "−N".
3. **− e + são zonas da máquina de gesto da fase 4**, não botões que capturam o ponteiro. O deslize de lado que começa sobre eles troca de comandante (`C5.5`). Os botões existem para o leitor de tela.
4. **Fora:**
   - gatilhos: vida 0, veneno 10 ou 21 de um comandante;
   - "FORA" grande, sem arte, motivo e vida pequenos;
   - zonas de ajuste desligadas;
   - "Voltar ao jogo" devolve 1 de vida.
   - O assento fora sai do ciclo de comandantes de origem dos outros.
5. **Verificação:** specs, toque emulado sobre − e + com arraste lateral, e prints com veredito.

## Arquivos
- `src/app/pages/match/commander-damage.ts` + spec
- `src/app/pages/match/match.ts`
- `life-grid/life-grid.ts`, `.html`, `.css`, `life-grid/seat-gesture.ts`

## Critérios
Ver `C5.1` a `C5.5` no `plan.json`.
