# Mesa e Entrada: avaliação heurística e percurso cognitivo

## Veredito de padrões manipulativos
Limpo. Nenhum padrão do catálogo apareceu em login, cadastro, PIN, nova partida ou mesa.

## Problemas por prioridade

### Crítico

**A mesa só se fecha declarando um vencedor**
- **O que acontece:** a rota da mesa recusa qualquer saída enquanto a partida está aberta (`stayAtTable`, `app.routes.ts:67`), e o único jeito de fechá-la é "Encerrar", que exige escolher um vencedor (`match.html:83`). Não existe descartar a partida nem encerrar sem vencedor.
- **Por que importa:** uma mesa montada com o jogador ou o deck errado, ou um jogo interrompido, só sai do celular gravando uma vitória que não aconteceu no ranking do grupo. Quem quer conferir uma regra ou o ranking no meio do jogo também não consegue.
- **Viola:** controle e liberdade do usuário; prevenção de erros.
- **Mudança:** oferecer, ao lado de encerrar, uma saída que descarta a partida (ou a fecha sem vencedor e fora do ranking), com confirmação, e permitir sair e voltar à mesa aberta sem perdê-la.

### Maior

**O encerramento já vem com um vencedor marcado**
- **O que acontece:** ao abrir "Encerrar partida", o jogador com mais vida já está selecionado (`match.ts:647`); com três jogadores empatados em 40, o primeiro deles aparece escolhido, e "Encerrar Partida" grava com um toque.
- **Por que importa:** com pressa, ao fim de uma noite, alguém confirma o padrão e o ranking credita a vitória à pessoa errada.
- **Viola:** prevenção de erros.
- **Mudança:** abrir o encerramento sem ninguém marcado e só liberar a confirmação depois de uma escolha explícita.

**Montar a mesa de toda noite custa uma dúzia de toques**
- **O que acontece:** "Nova partida" abre com 2 assentos vazios, sem o dono do celular sentado e sem lembrar a mesa anterior; cada assento pede abrir a lista de jogadores (sem busca nem ordem de uso) e, se houver mais de um deck, a lista de decks. Uma mesa de 4 pede dois "Adicionar jogador" e oito escolhas.
- **Por que importa:** é a tarefa mais repetida do produto e acontece com o grupo esperando em volta da mesa.
- **Viola:** flexibilidade e eficiência de uso; reconhecimento em vez de memória.
- **Mudança:** começar com 4 assentos, o dono do celular no primeiro e a última mesa do grupo como sugestão, e ordenar a lista de jogadores por quem jogou junto recentemente.

### Menor

**"Vidas" na rosca na verdade reinicia a partida**
- **O que acontece:** a fatia "Vidas" (`radial-menu.ts:224`) leva a "Todos a 40 · zera dano e turno". O rótulo diz um assunto, não a ação.
- **Por que importa:** quem procura ajustar uma vida específica cai numa ação que apaga a mesa inteira; a confirmação evita o estrago, mas a pessoa se perde.
- **Viola:** correspondência entre o sistema e o mundo real.
- **Mudança:** nomear a fatia pela ação que ela faz, reiniciar as vidas.

**Dano de comandante pela rosca leva quatro toques até o primeiro ponto**
- **O que acontece:** Comandante → vítima → comandante de origem → +1. As vítimas aparecem pelo nome do jogador e as origens pelo nome do comandante ("Krenko", "Meren of Cla…"), duas linguagens no mesmo fluxo.
- **Por que importa:** o dano acontece em combate, quando a mesa quer seguir o jogo; quem não lembra qual comandante é de quem erra a origem.
- **Viola:** flexibilidade e eficiência de uso; consistência e padrões.
- **Mudança:** encurtar o caminho a partir do assento atingido e mostrar a origem como jogador e comandante juntos.

**A falta de jogador ou deck na nova partida não aponta o assento**
- **O que acontece:** "Começar partida" com assento incompleto mostra um aviso genérico ("Escolha o jogador e o deck de cada assento", `new-match.ts:325`) sem marcar qual assento falta.
- **Por que importa:** com 5 ou 6 assentos, a pessoa precisa procurar o buraco rolando a tela.
- **Viola:** ajudar a reconhecer, diagnosticar e corrigir erros.
- **Mudança:** marcar o assento incompleto e levar a tela até ele.

**"Salvar · não salva" soa como falha**
- **O que acontece:** antes do primeiro salvamento automático, a fatia de salvar mostra "não salva" (`radial-menu.ts:219`), o mesmo tom de "falhou".
- **Por que importa:** a mesa acredita que perdeu algo e salva por medo; a mensagem não diz que o salvamento é automático.
- **Viola:** visibilidade do estado do sistema.
- **Mudança:** dizer quando o próximo salvamento automático acontece e reservar o tom de alerta para a falha.

**O painel de quem ainda não jogou mostra 0% e 0 vitórias**
- **O que acontece:** o painel vazio mostra "WIN RATE 0%" e "SEQUÊNCIA 0 vitórias" (`dashboard.html:47`, `:61`), com o rótulo em inglês.
- **Por que importa:** a primeira impressão de quem acabou de entrar é um placar zerado, que lê como derrota.
- **Viola:** correspondência entre o sistema e o mundo real; estética e design minimalista.
- **Mudança:** no estado vazio, trocar os números pelo convite para a primeira partida e escrever os rótulos em português.

### Cosmético

**O botão de encerrar não se distingue do de cancelar**
- **O que acontece:** no diálogo de encerramento, "Encerrar Partida" e "Cancelar" aparecem com o mesmo peso visual, e só o primeiro usa maiúscula em cada palavra.
- **Por que importa:** a ação que grava o resultado não se destaca da que desiste.
- **Viola:** consistência e padrões.
- **Mudança:** dar à confirmação o estilo de ação principal e alinhar a caixa do texto com o resto do app.

## O que proteger
- O login entra sozinho no sexto dígito, limpa o PIN e devolve o foco quando ele é recusado.
- O campo de PIN aceita colar, abre o teclado numérico e oferece o código do e-mail (`one-time-code`).
- O cadastro pede só nome e e-mail e explica o PIN antes de pedir.
- Os erros dos campos aparecem só depois que a pessoa passou pelo campo, ao lado dele.
- Cada toque na vida mostra a variação acumulada ao lado do número, que some sozinha.
- O jogador eliminado fica apagado e marcado "FORA" sem sair do lugar.
- Reiniciar as vidas pede confirmação e diz o que será zerado.
- O gesto de voltar do sistema não tira ninguém da mesa no meio do jogo.
- Quando a mesa salva e a deste celular divergem, as duas aparecem lado a lado para a mesa escolher.
- Um jogador com um só deck já tem o deck escolhido.
