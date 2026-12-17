# Desempenho da API e das consultas no PostgreSQL

## Comparação com o legado

As duas aplicações consultaram a mesma base local, com os 15 índices originais. O NestJS rodou no Docker e o legado .NET 8 no Windows. Para cada rota, executei uma requisição de aquecimento em cada API e depois três pares de requisições sequenciais, sempre começando pelo legado. A tabela apresenta a mediana de `tempo_ms` informada pelas próprias aplicações. A contagem de consultas permaneceu constante nas três execuções medidas.

| GET | SQL legado | SQL NestJS | Legado (ms) | NestJS (ms) |
| --- | ---: | ---: | ---: | ---: |
| `/api/reunioes` | 61 | 1 | 1.758 | 23 |
| `/api/reunioes/1/resumo` | 28 | 7 | 848 | 146 |
| `/api/dashboard/2` | 96 | 3 | 2.704 | 35 |
| `/api/piaps` | 45 | 3 | 1.481 | 15 |
| `/api/escalonamentos` | 20 | 1 | 662 | 4 |

Nos cenários da tabela, os corpos JSON coincidiram após excluir as métricas e, apenas no resumo, o campo adicional `indicadores[].meta` exigido pela seção 3.6 dos casos de uso. O legado consultava a meta sem incluí-la na resposta. Na reunião 1, as quatro medições de Delay retornaram meta 8, sem duplicação.

Na planta 2, a prioridade por indicador preserva a seleção de medições do cenário medido. Para conferir a [regra do dashboard](../DECISOES.md#seleção-de-kpis-no-dashboard), comparei os 30 snapshots mais recentes das 12 plantas com as medições disponíveis em cada data. Dos 360 snapshots, apenas seis mudaram em relação à seleção anterior dos oito menores IDs. Todos pertencem à planta 7 em 25/12/2026. A medição de Delay passou a integrar o detalhamento sem acrescentar consultas SQL.

Repeti a medição do resumo após acrescentar a meta. A mediana do NestJS passou de 30 para 146 ms entre as amostras. A junção com as metas e o desempate por ID acrescentam trabalho à consulta sem aumentar o número de chamadas ao banco. Como as execuções ocorreram em momentos diferentes, não é possível atribuir toda a variação à mudança.

O legado mantém um cache de plantas que pode alterar a contagem de consultas em escalonamentos. Os tempos dependem da máquina, da conexão de cada aplicação com o banco e do estado dos caches. Esta amostra local não mede concorrência ou capacidade de produção.

## Efeito dos índices opcionais

O teste compara as mesmas consultas do NestJS com o schema original e com os oito índices de [indices.sql](../sql/indices.sql). A base local contém 20 mil reuniões, 64 mil medições, 8 mil PIAPS e 25 mil comentários. Os 23 resultados SQL dos sete cenários permaneceram idênticos, inclusive na ordem das linhas.

### Resultados por consulta

Cada linha mostra uma consulta individual. Os tempos são medianas de execução no PostgreSQL em milissegundos, sem planejamento, rede ou processamento HTTP. Os blocos incluem acessos ao cache compartilhado e leituras, inclusive acessos repetidos. As setas indicam a mudança do schema original para o cenário com índices.

| Rota e consulta | Mediana em ms | Acessos a blocos |
| --- | ---: | ---: |
| Reuniões, listagem | 13,716 → 1,292 | 782 → 159 |
| Resumo da reunião 2, indicadores com metas | 49,366 → 9,068 | 1.927 → 126 |
| Resumo da reunião 2, planos e comentários | 11,496 → 0,510 | 953 → 8 |
| Resumo da reunião 2, PIAPS e escalonamentos | 5,297 → 0,540 | 522 → 6 |
| Resumo da reunião 2, comentários da reunião | 10,787 → 0,453 | 548 → 7 |
| Dashboard da planta 2, snapshots | 6,378 → 0,133 | 309 → 12 |
| Dashboard da planta 2, medições e metas | 20,451 → 1,492 | 1.979 → 157 |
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
