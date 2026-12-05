# Fase 2 — Propostas visuais e parada única

Repo: `MTG-ui` (só a pasta do plano). Nenhum código de produto.

## Objetivo

Produzir as páginas de proposta das telas novas, obter o aval do usuário e ter o schema de
preparação aplicado em produção — as duas coisas que destravam as fases 3 em diante.

## Passos

1. Ler o sistema visual vigente antes de desenhar: tokens em `MTG-ui/src/styles.css` (Grimório +
   Levitação: placas, vidro de painel, botão primário em pílula escura) e as telas que serão
   vizinhas — `shared/sidebar`, `shared/header.component`, `pages/profile`, `pages/login`.
2. Criar em `.claude/plan/playgroups/mockups/` páginas HTML autônomas que usam os mesmos tokens,
   com um **previewer de estados** (alternar estado, tema claro/escuro, 375px/1440px). Cada
   superfície e cada estado leva um `data-od-id` próprio:
   - seletor de playgroup: lista com o ativo; bloqueado por partida em andamento;
   - nome do ativo na navegação: menu lateral (desktop) e folha (celular);
   - estado vazio das telas de jogo, com "Criar playgroup" e "Tenho um link de convite";
   - criar playgroup: formulário; erro de nome; sucesso com o link e copiar;
   - página do convite: logado (nome + confirmar); deslogado (entrar / criar conta); inválido;
   - gestão: visão do membro; visão de dono/admin; remover com "renovar o link"; dono tentando
     sair (explicação + transferir; variante de membro único); apagar digitando o nome;
   - perfil: bloco do total geral (vitórias, partidas, win rate).
3. Capturar os prints `mockup-<âncora>-<estado>.png` em `pr/images/` (claro e escuro, 375 e 1440).
4. Preencher a coluna "Arquivo + âncora" do **Mapa RF ↔ âncora** em
   `00-contexto-e-arquitetura.md` com as âncoras reais e conferi-las por grep.
5. Commit + push do que foi produzido (`mockups/`, prints, mapa, `plan.json` com `C2.1` e `C2.2`).
6. **PARADA ÚNICA.** Marcar a fase `awaiting-human` e apresentar ao usuário, de uma vez:
   - as propostas, para aval (`C2.G1`) — ajustes pedidos são aplicados nos mockups e no mapa antes
     de fechar;
   - o pedido de rodar em **produção**, na pasta `MTG`:
     `$env:DATABASE_URL="postgresql://..."; npm run db:sql -- db/2026-12-04-playgroups.sql` e depois
     `npm run db:check`, colando a saída (`C2.G2`).
7. Com os dois fechados, `status:"done"`, commit + push, seguir para a fase 3.

## Arquivos criados/alterados

- `MTG-ui/.claude/plan/playgroups/mockups/*.html` (novos)
- `MTG-ui/.claude/plan/playgroups/pr/images/mockup-*.png` (novos)
- `MTG-ui/.claude/plan/playgroups/00-contexto-e-arquitetura.md` (mapa)

## Critérios de aceite

Ver `C2.1`, `C2.2`, `C2.G1`, `C2.G2` no `plan.json`. `C2.G1` e `C2.G2` são os únicos critérios
`needsHuman` fora da `inspecao-humana` (decisão `parada-unica`).
