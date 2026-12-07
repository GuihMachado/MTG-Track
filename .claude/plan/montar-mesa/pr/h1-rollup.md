# Montar mesa — roll-up para a inspeção humana (H.1)

Rascunho de referência: `docs/ux/wireframes-montar-mesa.html`. Prints do app em `pr/images/app-*.png`, recortes do rascunho em `pr/images/rascunho-*.png`. Todos os prints são do celular (375×812), tema escuro, chave `montarMesa` ligada no dev, conta QA (qa0 / Eva QA). Cada veredito abaixo é de um sub-agent de contexto limpo que comparou o par.

| Critério | Tela | Print do app | Rascunho | Veredito do agente |
|---|---|---|---|---|
| C4.1 | Painel com mesa aberta: cartão no topo, comandantes, Voltar à mesa | `app-c41-painel-mesa-aberta.png` | `rascunho-painel-aberta.png` | Aprovado na 1ª rodada. Depois do print, a fase 9.1 trocou o cartão focável pelo título-link (mesma aparência: herda a cor, sem sublinhado) |
| C4.3 | Mais de uma mesa aberta: "Mais N mesas abertas" | `app-c43-mais-mesas-abertas.png` | `rascunho-painel-varias.png` | Aprovado. O link fica na linha do título (decisão `mais-mesas-na-linha-do-titulo`) |
| C5.1 | Nova partida: o dono no assento 1, cartão da última mesa | `app-c51-nova-partida.png` | `rascunho-nova.png` | Aprovado na 1ª rodada |
| C5.2 | Mesa repetida: 4 assentos prontos | `app-c52-mesa-repetida.png` | `rascunho-repetida.png` | Aprovado na 1ª rodada |
| C5.4 | Última mesa com quem saiu: assentos marcados com o motivo | `app-c54-ultima-saiu.png` | `rascunho-ultima-saiu.png` | Aprovado. Ressalva: contorno na placa inteira, não só no seletor (R3) |
| C6.1 | Vida inicial: 20/30/40/50 à vista | `app-c61-vida-inicial.png` | `rascunho-nova.png` | Aprovado na 1ª rodada |
| C6.2 | Assento incompleto: a marca e a linha no assento | `app-c62-assentos-incompletos.png` (e `app-c63-jogador-repetido.png`) | `rascunho-incompleto.png`, `rascunho-repetido.png` | Aprovado na 2ª rodada, depois de reforçar a marca (borda e anel). Ressalvas: R5, R6 |
| C7.1 | Playgroup só com você: o convite | `app-c71-so-voce.png` | `rascunho-so-voce.png` | Reprovado na 1ª rodada (o Começar desabilitado parecia ativo); aprovado na 2ª, com o botão apagado. Ressalva: R8 |
| C7.2 | Sem rede ao abrir | `app-c72-sem-conexao.png` | `rascunho-sem-rede.png` | Aprovado na 1ª rodada |

Também em `pr/images/`, sem critério H.1: `app-c22-mesa-aberta-nao-salvou.png`, `app-c44-encerrada-outro-celular.png`, `app-c73-sem-conexao-comecar.png`, `app-nova-chave-desligada.png` e `app-painel-chave-desligada.png` (com a chave desligada nada muda).

## O que Guilherme confere
1. Cada par acima: aprovar ou apontar o que mudar.
2. **H.2** — resíduos R1–R11 em `plan.json` → `residuos` (mais o que o ciclo 2 da revisão deixar).
3. **H.3.1** — deck emprestado de quem saiu do playgroup aparece como "não existe mais": manter o texto ou criar um motivo próprio.
4. **H.4** — a virada (roteiro no relatório final e em `fase10-inspecao-humana.md`).
