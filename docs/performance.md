# Desempenho das consultas no PostgreSQL

O teste compara as mesmas consultas do NestJS com o schema original e com os oito índices de [indices.sql](../sql/indices.sql). A base local contém 20 mil reuniões, 64 mil medições, 8 mil PIAPS e 25 mil comentários. Os 23 resultados SQL dos sete cenários permaneceram idênticos, inclusive na ordem das linhas.

## Resultados

Cada linha mostra uma consulta individual. Os tempos são medianas de execução no PostgreSQL em milissegundos, sem planejamento, rede ou processamento HTTP. Os blocos incluem acessos ao cache compartilhado e leituras, inclusive acessos repetidos. As setas indicam a mudança do schema original para o cenário com índices.

| Rota e consulta | Mediana em ms | Acessos a blocos |
| --- | ---: | ---: |
| Reuniões, listagem | 13,716 → 1,292 | 782 → 159 |
| Resumo da reunião 2, indicadores | 7,808 → 0,382 | 1.449 → 7 |
| Resumo da reunião 2, planos e comentários | 11,496 → 0,510 | 953 → 8 |
| Resumo da reunião 2, PIAPS e escalonamentos | 5,297 → 0,540 | 522 → 6 |
| Resumo da reunião 2, comentários da reunião | 10,787 → 0,453 | 548 → 7 |
| Dashboard da planta 2, snapshots | 6,378 → 0,133 | 309 → 12 |
| Dashboard da planta 2, medições e metas | 21,917 → 1,265 | 1.979 → 157 |
| PIAPS, escalonamentos vinculados | 2,398 → 0,306 | 247 → 25 |
| PIAPS, comentários recentes | 5,070 → 0,500 | 547 → 35 |
| Escalonamentos, sem filtros | 1,111 → 1,338 | 48 → 48 |
| Escalonamentos, N5 para N1 | 2,618 → 3,384 | 247 → 247 |

## Escolha dos índices

- Os índices em `piap.reuniao_id` e `plano_acao.reuniao_id` atendem à contagem da página de reuniões e à busca dos detalhes de uma reunião. As chaves primárias de participantes e pilares já começam por `reuniao_id`.
- Em `comentario`, tipo e ID identificam juntos a entidade. O mesmo índice atende a reuniões, planos e PIAPS. Em `escalonamento`, o índice por PIAP permite localizar os eventos de uma lista de apontamentos.
- Em `indicador_valor`, o resumo filtra por reunião e o dashboard por planta e período. Os dois caminhos de acesso justificam índices separados. A busca de metas também usa planta e período.
- Em `dashboard_snapshot`, a planta vem primeiro, seguida por período e ID em ordem decrescente, permitindo parar assim que o limite é atingido.

Os oito índices apareceram nos planos medidos. Eles consomem espaço e aumentam o custo das escritas. A listagem de escalonamentos não apresentou ganho, inclusive no caso sem resultados. O índice por PIAP atende às outras rotas. Não foi acrescentado um índice específico para os filtros de nível sem evidência de benefício no uso habitual.

## Reprodução em desenvolvimento

Com as dependências instaladas e a base original já carregada, execute na raiz do projeto em PowerShell.

```powershell
Set-Location backend
node -r ts-node/register test/performance/medir-indices.ts
```

O script inicia o NestJS em processo, captura o SQL parametrizado do TypeORM e executa cada consulta com `EXPLAIN (ANALYZE, BUFFERS, TIMING OFF, FORMAT JSON)`. Descarta um aquecimento, calcula a mediana de cinco execuções e exibe os blocos e índices do último plano. Os tempos variam com carga e cache. A comparação usa uma transação com isolamento repetível e termina com `ROLLBACK`. A criação dos índices pode bloquear escritas até o fim da transação. Use uma base local sem carga concorrente.

Para manter os índices, execute separadamente na raiz, após a medição e a carga. O script de comparação recusa bases com os índices candidatos já instalados.

```powershell
Get-Content -Raw -Encoding UTF8 sql/indices.sql | docker compose exec -T pgr-postgres psql -U pgr_dev -d pgr_teste -v ON_ERROR_STOP=1 -1 -f -
```
