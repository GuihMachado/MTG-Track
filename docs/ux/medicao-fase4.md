# Medição depois da Fase 4

## Laboratório: telas públicas na Vercel
Medido em 2026-12-09 às 05:26, com o PageSpeed Insights (Lighthouse 13.7, Moto G Power emulado, 4G lento). A coluna "Antes" é a [linha de base](baseline-2026-12.md) de 2026-12-07, feita com o Lighthouse 12.

| Tela | Desempenho | Acessibilidade | LCP | CLS | TBT |
|---|---|---|---|---|---|
| Login (`/`) | 79 → 100 | 95 → 95 | 3,8 s → 0,8 s | 0,068 → 0 | 100 ms → 10 ms |
| Cadastro (`/register`) | 82 → 100 | 95 → 96 | 3,7 s → 0,8 s | 0,068 → 0 | 60 ms → 80 ms |
| Recuperar PIN (`/recuperar-pin`) | 87 → 100 | 94 → 95 | 3,2 s → 0,8 s | 0,068 → 0 | 40 ms → 10 ms |

As três telas cumprem a meta da cadeia 7 (LCP < 2,5 s, CLS < 0,1). A versão do Lighthouse mudou entre as duas medições, mas a melhora fica muito acima do que essa troca explicaria.

A nota de acessibilidade não subiu porque o contraste do texto de apoio continua em 2,84:1 (#23), que entra na Fase 5.

## Telas logadas: medidas locais dos pacotes
Estes números vêm dos planos de cada pacote, medidos no build de produção local:
- **Painel:**
  - baixa cerca de 22 kB, contra 53 kB antes;
  - o CLS da carga fria foi de 0,225 para 0.
- **Coleção:** abrir com cache foi de 205–339 ms para 90–144 ms.
- **Partidas:** abre com 20 partidas em vez do histórico inteiro.

## Campo: as cadeias com os eventos anônimos
O plano de leitura manda ler as cadeias 1, 2, 3 e 5 **duas semanas depois da virada da UX** ([metrics-mtg-track.md](metrics-mtg-track.md)).
- A última virada foi em 2026-12-09, então a leitura fica para **2026-12-23 ou depois**.
- A medição entrou em produção em 2026-12-07, e as mudanças da Fase 4 viraram nos dias seguintes. Por isso não existe uma janela de eventos "antes" limpa.
- A leitura de 2026-12-23 vale contra os limiares, e não contra uma linha de base de campo.
- O SUS da cadeia 1 fica sem número, porque a segunda rodada com usuários foi pulada.

As consultas abaixo são só de leitura. Guilherme as roda no banco de produção e me passa o resultado.

```sql
-- Janela: as duas semanas depois da virada.
-- Troque as datas se rodar em outro dia.
WITH janela AS (SELECT timestamptz '2026-12-09' AS ini, timestamptz '2026-12-23' AS fim)

-- Cadeia 1: a partida chega ao fim
SELECT 'encerramento' AS metrica,
       count(*) FILTER (WHERE m.closed_at IS NOT NULL)::numeric / nullif(count(*), 0) AS valor,
       count(*) AS casos
FROM matches m, janela j
WHERE m."matchDate" BETWEEN j.ini AND j.fim - interval '24 hours'
UNION ALL
SELECT 'mesas_perdidas', count(*), count(*)
FROM ux_events e, janela j
WHERE e.name = 'mesa_restaurada' AND e.props->>'origem' = 'falhou'
  AND e."occurredAt" BETWEEN j.ini AND j.fim
UNION ALL
SELECT 'salvamento_com_erro',
       count(*) FILTER (WHERE e.props->>'resultado' = 'erro')::numeric / nullif(count(*), 0),
       count(*)
FROM ux_events e, janela j
WHERE e.name = 'mesa_salva' AND e."occurredAt" BETWEEN j.ini AND j.fim

-- Cadeia 2: eliminações desfeitas em até 30 s
UNION ALL
SELECT 'eliminacao_acidental',
       count(*) FILTER (WHERE EXISTS (
         SELECT 1 FROM ux_events r
         WHERE r.name = 'jogador_revivido' AND r.session = e.session
           AND r.props->>'assento' = e.props->>'assento'
           AND r."occurredAt" BETWEEN e."occurredAt" AND e."occurredAt" + interval '30 seconds'
       ))::numeric / nullif(count(*), 0),
       count(*)
FROM ux_events e, janela j
WHERE e.name = 'jogador_eliminado' AND e."occurredAt" BETWEEN j.ini AND j.fim

-- Cadeia 3: montagens abandonadas
UNION ALL
SELECT 'montagem_abandonada',
       count(*) FILTER (WHERE NOT EXISTS (
         SELECT 1 FROM ux_events p
         WHERE p.name = 'partida_iniciada' AND p.session = e.session
           AND p."occurredAt" >= e."occurredAt"
       ))::numeric / nullif(count(*), 0),
       count(*)
FROM ux_events e, janela j
WHERE e.name = 'montagem_iniciada' AND e."occurredAt" BETWEEN j.ini AND j.fim;
```

```sql
-- Cadeia 3: tempo de montagem (mediana, em segundos)
SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY s) AS mediana_s, count(*) AS casos
FROM (
  SELECT extract(epoch FROM min(p."occurredAt") - e."occurredAt") AS s
  FROM ux_events e
  JOIN ux_events p ON p.session = e.session AND p.name = 'partida_iniciada'
                  AND p."occurredAt" >= e."occurredAt"
  WHERE e.name = 'montagem_iniciada'
    AND e."occurredAt" BETWEEN '2026-12-09' AND '2026-12-23'
  GROUP BY e.id, e."occurredAt"
) t;

-- Cadeia 7: Web Vitals p75 por rota (CLS vem multiplicado por 1000)
SELECT route, props->>'metrica' AS metrica,
       percentile_cont(0.75) WITHIN GROUP (ORDER BY (props->>'valor')::numeric) AS p75,
       count(*) AS amostras
FROM ux_events
WHERE name = 'web_vital' AND "occurredAt" BETWEEN '2026-12-09' AND '2026-12-23'
GROUP BY 1, 2
ORDER BY 1, 2;
```

Os limiares de cada linha estão em [metrics-mtg-track.md](metrics-mtg-track.md). Linha com menos casos que o mínimo indicado ali é lida junto com o período seguinte.

## O que isto decide
- **Laboratório:** a meta de velocidade da Etapa 1 está cumprida nas telas públicas.
- **Campo:** se a leitura de 2026-12-23 deixar alguma cadeia abaixo do limiar, a mudança responsável volta para correção antes do redesign. Se todas passarem, a Etapa 2 segue sem ressalva.
