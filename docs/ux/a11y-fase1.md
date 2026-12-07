## Crítico

### 1. Veneno, energia e os outros contadores só nascem por deslize

- **O que acontece:** trocar o contador ativo do assento (vida → veneno → energia → experiência → tesouro → radiação) só acontece por deslize na placa (`life-grid/life-grid.ts:271-293`, `life-grid/seat-counters.ts:36-44`). O atalho por toque são os chips, mas eles só aparecem para contador com valor maior que zero (`life-grid/life-grid.ts:326-327`), e a rosca não tem fatia de contadores (`radial-menu/radial-menu.ts:223-240`). O primeiro veneno de uma partida só existe para quem consegue deslizar.
- **Por que importa:** no TalkBack e no VoiceOver o deslize é engolido pelo leitor de tela; com teclado não há como deslizar; quem tem tremor ou usa uma mão só erra o eixo do gesto (ele exige 36px no eixo certo). Essas pessoas não conseguem registrar veneno, que é uma condição de derrota.
- **Viola:** 2.5.1 Gestos de Ponteiro; 2.1.1 Teclado.
- **Mudança:** cada assento ganha um controle de toque simples e focável, por exemplo o rótulo do contador ativo virando botão "Vida ▾", que percorre ou lista os seis contadores, mesmo os que estão em zero.

### 2. O resultado do dado não chega ao leitor de tela

- **O que acontece:** com o sorteio feito, o centro da rosca mostra o número, mas o nome acessível do botão é fixo, "Limpar resultado" (`radial-menu/radial-menu.ts:286`). Como o `aria-label` substitui o `<text>` interno (`radial-menu/radial-menu.html:339-349`), o valor sorteado não aparece em lugar nenhum da árvore de acessibilidade, e nada é anunciado quando ele muda.
- **Por que importa:** quem é cego ou tem baixa visão toca em "Sortear d20" e não ouve nada. O sorteio do primeiro jogador ou de um efeito de carta fica inacessível.
- **Viola:** 4.1.2 Nome, Função, Valor; 4.1.3 Mensagens de Status.
- **Mudança:** o número entra no nome do centro ("Saiu 14 no d20. Limpar resultado") e é anunciado uma vez, de forma educada, a cada sorteio.

## Maior

### 3. Vida, eliminação e turno mudam em silêncio

- **O que acontece:** a tela da mesa não tem nenhuma região viva (não há `aria-live`, `role="status"` nem LiveAnnouncer em `pages/match/`). Os botões dizem só "Subtrair vida de Ana" ou "Somar vida de Ana", sem o valor atual (`life-grid/life-grid.html:170-176`). O delta flutuante é `aria-hidden` (`life-grid/life-grid.html:198`). A eliminação é só animação mais o rótulo "Fora" (`life-grid/life-grid.css:425-460`; o comentário diz que "o toast saiu"). A troca de turno pela moeda também não é anunciada (`life-grid/table-hub/table-hub.ts:53-56`), nem a instrução do modo de troca de assentos (`match.html:64-67`).
- **Por que importa:** quem usa leitor de tela toca em "Subtrair vida" e não sabe se o toque contou nem qual é a vida agora. Para conferir, tem que sair do botão, achar o numeral e voltar, a cada ponto de dano. Também não fica sabendo quem saiu da partida.
- **Viola:** 4.1.3 Mensagens de Status.
- **Mudança:** uma região viva educada por mesa anuncia o saldo quando a rajada de toques termina (mesma janela do delta, por exemplo "Ana, 37 de vida, menos 3"), a eliminação ("Ana está fora") e o turno ("Turno 5"). O valor atual também entra no nome dos botões de vida.

### 4. Diálogos e folhas próprios não levam o foco nem o devolvem

- **O que acontece:** a pergunta "Esta mesa foi salva em outro celular" é um `alertdialog` com `aria-modal` (`match.html:38-59`), mas não move o foco para dentro, não prende o foco e não torna a mesa de trás inerte. Os botões de vida continuam alcançáveis por baixo do véu. As folhas "Emprestar deck" e "Novo deck" (`new-match/lend-sheet/lend-sheet.html:3-4`, `new-match/quick-deck-sheet/quick-deck-sheet.html:3`) fazem o mesmo: fecham com Esc, mas não há nenhum `focus()` nem retorno ao gatilho em `lend-sheet.ts` e `quick-deck-sheet.ts`.
- **Por que importa:** quem usa leitor de tela abre a mesa e não ouve a pergunta que bloqueia a partida. Pior, pode mudar vidas numa mesa que ainda vai ser substituída. Na folha, quem usa teclado ou leitor fica preso no formulário de trás e, quando a folha fecha, perde o lugar.
- **Viola:** 2.4.3 Ordem do Foco; 4.1.2 Nome, Função, Valor.
- **Mudança:** todo diálogo próprio põe o foco no título ou no primeiro botão ao abrir, mantém o foco dentro dele, deixa o resto da tela inerte e devolve o foco ao gatilho ao fechar.

### 5. A rosca perde o foco a cada submenu e não o devolve à moeda

- **O que acontece:** este achado se soma ao que já se sabe (sem foco inicial e sem `inert`). As fatias são recriadas a cada troca de vista (`radial-menu/radial-menu.html:296`, `@for … track slice.key`; `radial-menu.ts:194`). Ativar "Dado" ou "Comandante" remove o nó focado, e o foco cai no `<body>`. Ao fechar, `closeMenu()` (`match.ts:620-624`) só muda o estado, e o foco não volta à moeda do turno.
- **Por que importa:** quem usa teclado ou leitor de tela tem que recomeçar a navegação do topo da página a cada passo do dano de comandante (vítima → fonte → ±1), que são três submenus seguidos.
- **Viola:** 2.4.3 Ordem do Foco.
- **Mudança:** a cada troca de vista, o foco vai para a primeira fatia (ou para o centro "Voltar"); ao fechar a rosca, volta para a moeda.

### 6. O dano de comandante de cada oponente se distingue só pela cor

- **O que acontece:** os chips de dano de comandante no assento mostram um ponto na cor do assento que bateu, uma espada e o número (`life-grid/life-grid.html:247-256`, `life-grid/life-grid.css:293-299`). A fonte só aparece no `aria-label`, nunca na tela. O nível letal também é só cor âmbar (`.chip.lethal`, `life-grid.css:286-290`), e o rótulo acessível não diz "letal" (`life-grid.ts:218`).
- **Por que importa:** com dois chips "14" e "9", quem tem daltonismo (cerca de 8% dos homens) não sabe qual comandante está perto de 21, e as cores de mana vermelho e verde são justamente o par que essas pessoas confundem.
- **Viola:** 1.4.1 Uso de Cor.
- **Mudança:** cada chip leva a letra do pip do assento de origem (a mesma que já separa dois jogadores da mesma cor), e o estado letal ganha uma marca de forma (contorno ou "!") e "letal" no nome acessível.

### 7. Os seletores da nova partida não dizem a qual assento pertencem

- **O que acontece:** cada cartão tem "Assento N" como texto solto (`new-match/new-match.html:26`). O seletor de jogador não tem rótulo além do placeholder "Escolher jogador" (`new-match.html:45-50`). O gatilho de deck tem como nome só o nome do deck ou o placeholder (`deck-select/deck-select.html:1-32`). O botão "Remover jogador" não diz qual (`new-match.html:28-29`). Além disso, o `listbox` dos decks tem botões de ação ("Emprestar deck", "Novo deck") misturados às opções (`deck-select.html:35-86`).
- **Por que importa:** quem usa leitor de tela ouve quatro "Escolher jogador, botão" iguais e não sabe qual assento está preenchendo. Remover jogador sem saber qual é um erro difícil de perceber.
- **Viola:** 1.3.1 Informações e Relações; 2.4.6 Cabeçalhos e Rótulos; 4.1.2 Nome, Função, Valor.
- **Mudança:** cada cartão de assento vira um grupo rotulado "Assento N", e os controles levam o assento e o jogador no nome ("Jogador do assento 2", "Deck de Ana", "Remover Ana do assento 2"). As ações de emprestar e criar ficam fora do `listbox`.

### 8. Erros de entrada: o de validação é mudo e o da API vive só no toast

- **O que acontece:** quando o envio falha na validação, `login()` só chama `markAllAsTouched()` (`login/login.ts:100-104`). O foco não vai ao campo inválido, e os parágrafos de erro não têm `role="alert"` (`login/login.html:54`, `:73`; o mesmo em `register/register.html:44`, `:71`, `:75`), ao contrário do que `set-pin.html:47` já faz. Com PIN errado (401), as casas são limpas, `aria-invalid` volta a falso e a mensagem "E-mail ou PIN inválidos" aparece só no toast (`login/login.ts:130-140`). O cadastro também manda falhas da API só para o toast (`register/register.ts:112`).
- **Por que importa:** quem usa leitor de tela toca em "Entrar" e não ouve nada. No PIN errado, a única pista é um toast que some em segundos. Quem tem dificuldade cognitiva vê o campo vazio sem explicação.
- **Viola:** 3.3.1 Identificação de Erro; 4.1.3 Mensagens de Status.
- **Mudança:** quando o envio falha, o foco vai para o primeiro campo com erro, e todo erro (inclusive o 401) fica escrito embaixo do campo com `role="alert"`, como no criar PIN. O toast passa a ser redundante.

### 9. Confirmações destrutivas somem em 10 segundos

- **O que acontece:** `NotificationService.confirm()` monta a confirmação como toast com prazo padrão de 10s (`shared/notification/notification.service.ts:73-81`). É usado para sair com a mesa aberta (`shared/session/session.service.ts:115`), restaurar as regras da casa, excluir deck, sair do playgroup e limpar a lista de proxies.
- **Por que importa:** 10s é pouco para quem usa leitor de tela achar o toast (que fica fora da ordem de foco, só alcançável por Alt+T), para quem lê devagar e para quem tem pouca coordenação. Se a pessoa não chega a tempo, a ação some sem aviso de que foi cancelada.
- **Viola:** 2.2.1 Ajustável por Tempo.
- **Mudança:** confirmação destrutiva vira diálogo modal sem prazo, com o foco no botão seguro (Cancelar).

### 10. O PIN "oculto" é lido em voz alta

- **O que acontece:** "Mostrar/Ocultar" troca só o que as casas desenham (ponto ou dígito, `shared/pin-field/pin-field.html:9-16`). O input real que o `brn-input-otp` cria continua um campo de texto comum, e `pin-field.ts:62-71` só põe `id`, `aria-invalid` e `aria-describedby`. As casas são `aria-hidden`.
- **Por que importa:** quem usa leitor de tela ouve cada dígito do PIN na mesa, com os amigos em volta, mesmo com o PIN "oculto". Para quem enxerga, o mascaramento é real; para essa pessoa, não.
- **Viola:** 1.3.1 Informações e Relações (o mascaramento existe só na apresentação).
- **Mudança:** com o PIN oculto, o input real vira campo de senha (com `inputmode` numérico) e só passa a texto quando a pessoa escolhe "Mostrar".

### 11. Texto de 7 a 10px numa tela que trava o zoom

- **O que acontece:** a mesa bloqueia a pinça (`match.css:5-9`, `touch-action: none`) e tem rótulos em px fixo: "Turno" na moeda a 7px (`life-grid/table-hub/table-hub.css:75`), "Fora" e "Tocar para trocar" a 9px (`life-grid/life-grid.css:314`, `:323`), o contador ativo a 10px (`life-grid.css:189`), o nome a no mínimo 10px (`life-grid.css:176`) e as legendas da rosca a 9,5 e 10px (`radial-menu/radial-menu.css:287`, `:292`).
- **Por que importa:** "Fora" é o único sinal em texto de que alguém foi eliminado. A 9px, numa mesa vista de lado a meio metro, quem tem baixa visão ou passou dos 45 anos não lê, e nem pode ampliar.
- **Viola:** 1.4.4 Redimensionar Texto.
- **Mudança:** nenhum texto da mesa fica abaixo de 12px (nome e "Fora" a 12px, rótulos em caixa alta a 11px com mais espacejamento), e os tamanhos acompanham a preferência de texto do sistema.

## Menor

### 12. Vida baixa é só âmbar

- **O que acontece:** com vida ≤ 10, o numeral, a borda e o halo ficam âmbar (`life-grid/life-grid.css:224-228`, `:404-419`; `life-grid.ts:222`), sem rótulo nem marca de forma.
- **Por que importa:** quem tem daltonismo não vê o alerta. Este alerta, porém, é complementar, porque o número continua visível.
- **Viola:** 1.4.1 Uso de Cor.
- **Mudança:** a vida baixa ganha um sinal que não depende da cor (contorno no numeral ou um ícone pequeno), e "vida baixa" entra no nome acessível do assento.

### 13. O anel de foco some em qualquer tela de toque

- **O que acontece:** com `pointer: coarse`, `.tap`, `.chip` e a moeda perdem o `:focus-visible` (`life-grid/life-grid.css:357-362`, `life-grid/table-hub/table-hub.css:45-46`), e a rosca também (`radial-menu/radial-menu.css:216`).
- **Por que importa:** celular ou tablet com teclado Bluetooth ou acesso por interruptor continua `coarse`, e essas pessoas navegam a mesa sem saber onde está o foco.
- **Viola:** 2.4.7 Foco Visível.
- **Mudança:** o anel continua para `:focus-visible` vindo de teclado. O problema do toque longo do Android se resolve com um anel discreto, só na borda da placa, em vez de removê-lo.

### 14. Chips de contador abaixo de 24px

- **O que acontece:** o chip tem `font-size` de no mínimo 11px, `padding: 0.3em 0.55em` e `line-height: 1` (`life-grid/life-grid.css:243`, `:266-284`), o que dá cerca de 20px de altura, com 0,35em (cerca de 4px) entre chips. O "Remover jogador" da nova partida tem 28px (`new-match/new-match.css:66-71`), e o fechar das folhas tem 32px (`new-match/seat-sheet.css:69-74`).
- **Por que importa:** na mesa de seis, quem tem dedo grande, tremor ou está com a mão ocupada acerta o chip vizinho ou a zona de vida que fica por baixo.
- **Viola:** 2.5.8 Tamanho do Alvo (Mínimo).
- **Mudança:** a área de toque do chip chega a 24px no mínimo (por enchimento invisível, sem mudar o desenho), e os botões de fechar e remover chegam a 44px.

### 15. A moeda ensina um toque duplo que o leitor de tela não faz

- **O que acontece:** o nome da moeda é "Toque para os comandos da mesa, toque duplo para passar o turno" (`life-grid/table-hub/table-hub.ts:17`), e a separação depende de dois cliques em 280ms (`table-hub/tap-gesture.ts:6`, `:29-40`).
- **Por que importa:** no TalkBack e no VoiceOver, o toque duplo é um clique só, então a instrução engana. A saída existe (rosca → Turno → +1), mas ninguém diz isso. Quem tem tremor pode passar o turno sem querer.
- **Viola:** 3.3.2 Rótulos ou Instruções.
- **Mudança:** o nome acessível da moeda fica "Turno 5. Comandos da mesa", e a rosca ganha uma fatia "Passar turno" já no primeiro nível.

## Manter

- Movimento reduzido está coberto na mesa, na rosca, na moeda e no diálogo de restauração (`life-grid.css:521-537`, `radial-menu.css:363-395`, `table-hub.css:128-149`, `match.css:60-64`).
- O PIN tem rótulo real (`label for="pin"` → `id` injetado no input), `aria-invalid` e `aria-describedby` (`pin-field.ts:62-71`). O criar PIN já usa `role="alert"` no erro (`set-pin.html:47`).
- Dois jogadores da mesma cor se separam pela letra do pip, não só pela cor (`life-grid.html:228-230`). A eliminação tem o rótulo em texto "Fora", que só precisa crescer (achado 11).
- A pinça fica liberada fora da mesa (`index.html:7-20`), e `lang="pt-BR"` está declarado.
