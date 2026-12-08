# Inspeção humana do pacote Entrada e app inteiro (H.1 a H.6)

O pacote está construído atrás da chave `entradaApp` e pushado na master. Em produção a chave ainda está desligada. Para ver o pacote no seu celular sem fazer a virada, abra https://mtg-track.vercel.app/?entrada=nova. Para voltar ao de hoje, abra `?entrada=antiga`. A escolha fica guardada no aparelho.

| Fase | Commit |
|---|---|
| 1 Chave | 6908306 |
| 2 Cabeçalho (fora da chave, em produção) | 59a7243 |
| 3 Carga (fora da chave, em produção) | 02f7764, 752dd10 |
| 4 Erro na tela | bb8d3d9 |
| 5 Textos | 99ff2d9 |
| 6 Toque e nativo | fde6034 |
| Doc | 3a6d518 |
| Revisão e correção | bc8019f |

## H.1: prints contra os rascunhos

Rascunhos em `docs/ux/wireframes-entrada-app.html`. Todos os prints são de 375x812 (arquivo em 2x), com a chave ligada. Cada um teve o veredito por escrito de um agente de contexto limpo.

### C4.1: PIN recusado no Entrar
Rascunho: `scr-login-erro`.

![PIN recusado](images/app-login-erro.png)

- **O que se vê:** "E-mail ou PIN inválidos." acima de Entrar, com "Recebeu o PIN por e-mail? Ele vale 24 horas e só uma vez." embaixo. As casas do PIN ficam limpas e não aparece aviso.
- **Veredito do agente:** APROVADO. Posição, textos e ordem batem com o rascunho.

### C4.3: Criar conta com erro
Rascunho: `scr-cadastro`.

![Criar conta com erro](images/app-cadastro-erro.png)

- **O que se vê:** "Não foi possível concluir o cadastro." acima do botão, sem aviso. Recuperar PIN e Criar PIN fazem o mesmo, cada uma com o próprio texto.
- **Veredito do agente:** APROVADO, com uma diferença menor. O rascunho tem a ajuda "Tente de novo em instantes.", que a tabela Textos não pede. Essa diferença está em R3.

### C5.1: assinatura e exemplo do nome
Rascunhos: `scr-login` e `scr-cadastro`.

![Entrar](images/app-login.png)
![Criar conta](images/app-cadastro.png)

- **O que se vê:** a assinatura diz "grátis · sem anúncios" em 12 px. O exemplo do nome diz "Como te chamam na mesa". "e-mail" aparece com hífen.
- **Veredito do agente:** APROVADO. Duas diferenças ficam fora da tabela Textos (R5): o rascunho põe a assinatura também no cadastro, e a frase de ajuda do e-mail é outra.

### C6.1: botão apertado
Rascunho: `scr-toque`.

![Entrar apertado](images/app-botao-toque.png)

- **O que se vê:** Entrar encolhe para 97% enquanto o dedo está nele (634 px contra 654 px dos campos), sem anel de foco e sem mudar de cor. Com movimento reduzido ele não encolhe, só escurece um pouco.
- **Veredito do agente:** APROVADO.

**Sua resposta (H.1):** aprova os quatro? ______

## H.2: resíduos (preciso de uma resposta para cada)

1. **R1: o painel ainda pula com mesa aberta.** O cartão "Mesa aberta" chega com a lista de partidas e empurra o painel 230 px na carga fria (CLS 0,23). Isso não vem do cabeçalho, que este pacote corrigiu: é o #29 (carga de listas), do pacote Painel, Partidas e Coleção.
   *Proposta:* fica para aquele pacote.
2. **R2: falta o Lighthouse 12 na Vercel.** A medida "depois" na Vercel saiu pelo PageSpeed Insights: LCP 0,8 s e CLS 0 no Entrar e no Criar conta. O Lighthouse 12 da linha de base não rodou, porque o desafio de segurança da Vercel passou a responder 403 ao navegador sem tela. Eu não contornei.
   *Proposta:* rodar o Lighthouse do DevTools no seu navegador contra `/` e `/register`. E conferir se o modo de desafio da Vercel ficou ligado de propósito.
3. **R3: ajuda no erro do cadastro.** O rascunho mostra "Tente de novo em instantes." embaixo do erro do cadastro.
   *Pergunta:* entra no cadastro, no Recuperar PIN e no Criar PIN quando a API não responde? Ou fica sem?
4. **R4: "Email" nas mensagens da API.** A API ainda escreve "Email inválido.", "Este email já está cadastrado." e outras.
   *Pergunta:* troco num commit pequeno no MTG (sem SQL) ou fica como está?
5. **R5: assinatura e ajuda do e-mail no Criar conta.**
   *Pergunta:* o cadastro ganha a assinatura "grátis · sem anúncios" no rodapé? E a ajuda do e-mail vira "O PIN chega neste e-mail."?

## H.3: decisão de negócio levantada na revisão

- **H.3.1: o texto de sem conexão.** Com a chave ligada, quando a API não responde (status 0), o texto "Servidor fora do ar. Verifique se a API está rodando." fica escrito acima do botão de Entrar, Criar conta, Recuperar PIN e Criar PIN. Hoje ele aparece só no aviso, que some sozinho. É um texto de desenvolvedor que agora fica fixo para o público.
  *Pergunta:* troco por "Sem conexão com o servidor. Tente de novo em instantes." (ou outro texto seu) ou fica como está?

As decisões que tomei durante a execução estão no `plan.json`, em `decisions`, todas com `source: "inferred"`. São elas:
- a chave e o que ficou fora dela;
- o cabeçalho semeado pela URL, supondo playgroup cheio;
- as telas logadas fora do bundle da entrada;
- "e-mail" por ternário;
- as dicas de Enter atrás da chave;
- o toque sem camada, com a pílula da Nova partida intacta;
- a trava de rolagem convivendo com o CDK.

## H.4: virada (só depois do seu aval no H.1 a H.3)

Não há SQL nem mudança na API.

1. Em `src/environments/environment.prod.ts`, trocar para `entradaApp: true`. Depois, commit e push na master do MTG-ui.
2. Esperar a Vercel publicar. Conferir que o bundle novo está no ar: `main-*.js` muda e a assinatura em `/` diz "grátis · sem anúncios".
3. No seu celular, sem `?entrada`, abrir Entrar, errar o PIN e ver a linha "E-mail ou PIN inválidos." acima do botão. Conferir também que Entrar afunda ao toque.
4. Quem já usou `?entrada=antiga` naquele aparelho continua no caminho antigo até abrir `?entrada=nova`.

## H.5: ledger

`docs/decisions.md` já tem as quatro decisões de 2026-12-08 deste pacote, todas `active`:
- confirmações no aviso;
- sem leitor de tela;
- sem puxar-para-atualizar;
- pacote aprovado.

**Sua resposta (H.5):** confere? ______

## H.6: limpeza

Depois da virada, remover `.claude/plan/entrada-app/` num commit `Chore:`.
