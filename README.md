# MTG-ui

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.0.2.

## Playgroups

O front **segue o `enforced` da API** (`GET /playgroups`): não há chave própria. Com a chave da API
desligada (`PLAYGROUPS_ENFORCED`), nada da feature aparece — sem seletor, sem estado vazio, sem
total no perfil — e o app se comporta como antes.

Com a chave ligada:

- O playgroup ativo vai em toda requisição no cabeçalho `X-Playgroup-Id` (interceptor). Recusa
  `403 not-a-member` troca para outro playgroup com um aviso; sem nenhum playgroup, as telas de jogo
  (Home, Partidas, Ranking, Estatísticas, Regras, Nova partida) mostram o estado vazio com
  "Criar playgroup" e "Tenho um link de convite". Coleção, proxies e busca de cartas seguem
  funcionando: dado de cartas é da pessoa.
- Rotas novas:
  - `/convite/:token` — abre o link de convite, logado ou não (sem `authGuard`). Deslogado, guarda o
    convite e o retoma depois do login ou do cadastro;
  - `/playgroup` — gestão do playgroup ativo: membros e papéis, link, renomear, sair, transferir
    a posse e apagar. Cada ação aparece só para o papel que pode executá-la; a API decide de verdade.
- O seletor de playgroup fica no menu lateral (desktop) e na folha do menu (celular), com
  "Gerenciar", "Criar playgroup" e "Tenho um link de convite".
- O perfil mostra o **total geral** (vitórias, partidas, win rate) somando os playgroups atuais.

Chaves no `localStorage`:

| Chave | O que guarda |
| --- | --- |
| `playgroup-id` | Playgroup ativo. Sem ela (ou com um id que a conta não tem), o app escolhe o primeiro da lista |
| `pending-invite` | `{ token, accepted }` de um convite aberto deslogado, retomado depois do login/cadastro |

As duas saem no logout.

## Mesa centrada no assento

A mesa nova (`/match`) deixa cada jogador registrar no próprio assento vida, contadores e dano de
comandante, e encerra escolhendo o vencedor no assento ou fechando sem vencedor. Fluxo, estados e
textos em `docs/ux/journey-`, `states-` e `copy-mesa-assento.md`; plano em
`.claude/plan/mesa-assento/`.

- **Chave até a virada (H.4):** `environment.mesaAssento` (ligada em desenvolvimento, desligada em
  produção). `?mesa=nova` ou `?mesa=antiga` na URL troca a mesa deste aparelho e fica guardada em
  `localStorage['mesa-assento']`.
- **No assento:** toque soma ou tira 1, segurar aplica 5; deslize na direção do jogador passa pelos
  contadores, de lado pelos comandantes de origem (dano de comandante tira vida junto). Vida 0,
  10 de veneno ou 21 de um comandante põem o assento **fora**, com "Voltar ao jogo".
- **Menu da mesa:** Turno, Dado, Salvar, Assentos (lugar e cor), Recomeçar, Encerrar.
- **Fechar sem vencedor:** `PATCH /match/finish/:id` sem `winnerId`. A partida fica no histórico
  com a marca "Sem vencedor · fora do ranking" e não entra em ranking nem estatísticas.
- **Sem rede:** a mesa abre do celular, salva quando a rede volta e o encerramento espera numa fila
  (vale também com a chave desligada). Sessão expirada no meio da partida mantém a mesa e volta a
  ela depois do PIN.

Chaves da mesa no `localStorage` (saem ao encerrar e no logout):

| Chave | O que guarda |
| --- | --- |
| `matchId`, `match-start`, `match-starting-life` | A partida aberta neste aparelho |
| `match-seats` | Assentos (ordem, cor, vida, contadores, dano), turno, `updatedAt` e `syncedAt` (última mesa do servidor que este aparelho conhece) |
| `match-snapshot` | A partida como a API devolveu na última abertura: nomes e comandantes para abrir sem rede |
| `match-owner` | Dona da mesa quando a sessão expirou; o login de outra conta apaga a mesa |
| `finish-pendente` | Encerramento confirmado sem rede, até a API responder (fica no logout, só a mesma conta envia) |
| `mesa-assento` | `nova` ou `antiga`, escolhida por `?mesa=` |

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
