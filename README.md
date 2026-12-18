# CR Digital | API de rotinas industriais

Backend em TypeScript com NestJS 11, TypeORM e PostgreSQL 16. A API é **somente de leitura** e implementa as seis rotas GET do [legado em .NET 8](legado/README.md). Permite verificar a disponibilidade do serviço e consultar reuniões, indicadores, PIAPS, escalonamentos e planos de ação já registrados.

[Compatibilidade com o legado](#compatibilidade-com-o-legado) · [Rotas da API](#consultar-a-api) · [Testes](#testes-e-qualidade)

## Executar com Docker

Você só precisa do Docker com Compose v2. Na raiz do projeto, siga **apenas uma** das opções abaixo. Se tiver dúvida, [confira o estado do banco](#verificar-o-banco-e-os-serviços).

### Primeira execução com banco vazio

Execute um comando por vez. A carga pode levar alguns minutos. Aguarde a mensagem **COMMIT** do segundo comando antes de executar o terceiro.

```sh
docker compose up -d --wait pgr-postgres
docker compose run --rm carga
docker compose up -d --build --wait
```

### Banco já carregado

```sh
docker compose up -d --build --wait
```

### Acessar a aplicação

- [Swagger](http://localhost:3000/docs) para explorar e testar as seis rotas.
- [Listagem de reuniões](http://localhost:3000/api/reunioes) para conferir os dados. Com a base fornecida, espere 12 reuniões e `consultas_sql` igual a 1.

### Índices adicionais (opcional)

A API funciona com o schema original. A comparação de desempenho com o legado usou apenas os índices originais do banco.

O arquivo [indices.sql](sql/indices.sql) propõe oito índices adicionais para otimizar consultas específicas. O Docker Compose não os cria automaticamente. Consulte o [relatório de performance](docs/performance.md) para ver a justificativa de cada índice, os resultados com e sem os índices adicionais e as instruções para aplicá-los.

## Compatibilidade com o legado

Ao comparar os JSONs, desconsidere `tempo_ms` e `consultas_sql`, que refletem a execução de cada aplicação. Há duas diferenças funcionais intencionais.

| Rota | O que muda na resposta |
| --- | --- |
| `GET /api/reunioes/:id/resumo` | O campo [`indicadores[].meta`](DECISOES.md#meta-no-resumo-da-reunião) atende à seção 3.6 dos casos de uso. O legado consultava a meta, mas a omitia do JSON. |
| `GET /api/dashboard/:plantaId` | A [seleção de KPIs](DECISOES.md#seleção-de-kpis-no-dashboard) prioriza uma medição de cada indicador disponível na mesma planta e data. Os IDs em `kpis` podem mudar, mantendo o limite de oito e os valores consolidados. |

**OEE preservado por rota.** Nas duas aplicações, a medição 600 (75,79%) aparece como `VERDE` no resumo e `AMARELO` no dashboard. A [decisão sobre o semáforo](DECISOES.md#semáforo-do-oee) explica por que a unificação depende de validação da área de negócio.

[Enunciado original](docs/desafio-original.md) · [Casos de uso](docs/use-cases.md) · [Decisões técnicas](DECISOES.md) · [Performance](docs/performance.md) · [Postman](docs/CR-Digital.postman_collection.json)

O [escopo da API](DECISOES.md#escopo-da-api) segue os contratos da seção 3 dos casos de uso. Operações como registrar presença, lançar overrides e reprocessar períodos históricos ficam fora desta entrega.

## Verificar o banco e os serviços

A inicialização normal preserva o volume. Se tiver dúvida sobre o estado do banco, inicie apenas o PostgreSQL com `docker compose up -d --wait pgr-postgres` e confira as tabelas antes de continuar.

```sh
docker compose exec -T pgr-postgres psql -U pgr_dev -d pgr_teste -c "SELECT tablename FROM pg_tables WHERE schemaname='public';"
```

Se a consulta retornar zero tabelas, siga as instruções para banco vazio. O [script de primeira carga](sql/primeira-carga.sql) importa os 14 CSVs versionados e recusa a execução se o schema `public` já contiver tabelas. Em caso de erro, a transação desfaz a importação.

**Atenção** — Os scripts originais `scripts/carga.ps1` e `scripts/carga.sh` regeneram os CSVs e executam `TRUNCATE`. O fluxo acima dispensa esses scripts.

Use `docker compose ps` para conferir o estado dos serviços. O [health check](http://localhost:3000/health) verifica a conexão com o PostgreSQL mesmo quando as tabelas ainda não existem.

O fluxo em contêiner inclui o Node.js e o cliente PostgreSQL. O SDK .NET 8 só é necessário para executar o legado e os testes de contrato.

Para pausar e retomar os serviços, use `docker compose stop` e `docker compose start`.

O Compose publica as portas da API e do PostgreSQL apenas em `127.0.0.1` para acesso local. As variáveis `PGR_API_PORT` e `PGR_DB_PORT` permitem alterar as portas padrão 3000 e 55432, respectivamente. Dentro da rede Docker, a API acessa `pgr-postgres:5432`.

## Consultar a API

Abra o [Swagger UI](http://localhost:3000/docs) para consultar os parâmetros e executar as rotas com **Try it out**. A [especificação OpenAPI em JSON](http://localhost:3000/docs-json) também pode ser importada em clientes HTTP.

Todas as rotas usam GET. Os links abaixo apontam para o NestJS com as portas padrão.

| Rota | Parâmetros e comportamento |
| --- | --- |
| [`/health`](http://localhost:3000/health) | Estado da conexão e métricas acumuladas |
| [`/api/reunioes`](http://localhost:3000/api/reunioes) | Até 12 reuniões. Filtros opcionais `plantaId`, `nivel` e `turno` |
| [`/api/reunioes/1/resumo`](http://localhost:3000/api/reunioes/1/resumo) | Dados da reunião, participantes, pilares, indicadores, planos, PIAPS e comentários |
| [`/api/dashboard/2?dias=10`](http://localhost:3000/api/dashboard/2?dias=10) | Histórico da planta. `dias` aceita 1 a 30 registros e usa 10 por padrão |
| [`/api/piaps?status=aberto&top3=sim`](http://localhost:3000/api/piaps?status=aberto&top3=sim) | Até 12 PIAPS. Filtros opcionais `status` e `top3` |
| [`/api/escalonamentos?nivelOrigem=N4&nivelDestino=N5`](http://localhost:3000/api/escalonamentos?nivelOrigem=N4&nivelDestino=N5) | Até 15 eventos. Os dois filtros são opcionais e aceitam N1 a N5 |

Para validar manualmente, importe a [coleção do Postman](docs/CR-Digital.postman_collection.json) e execute a pasta **01 · NestJS**. A segunda pasta requer o legado ativo na porta 3300.

## Executar o backend localmente

Use Node.js 24 e npm, com o PostgreSQL carregado e ativo. Se o backend do Compose estiver ocupando a porta 3000, execute `docker compose stop backend` na raiz antes de iniciar o processo local.

```sh
cd backend
npm ci
npm run build
npm start
```

Para desenvolvimento, use `npm run start:dev`. Os valores padrão já apontam para o PostgreSQL do Compose em `localhost:55432`. Para personalizar a conexão local, consulte [backend/.env.example](backend/.env.example) e crie `backend/.env`.

## Testes e qualidade

Execute em `backend/` após `npm ci`. Os testes HTTP iniciam a aplicação em processo.

| Comando | Escopo | Pré-requisitos |
| --- | --- | --- |
| `npm test` | Testes unitários por componente | Node.js 24 |
| `npm run test:integration` | Repositórios | PostgreSQL com permissão para tabelas temporárias |
| `npm run test:e2e` | Rotas HTTP com Supertest | PostgreSQL com permissão para tabelas temporárias |
| `npm run test:cov` | Cobertura de unitários, integração e ponta a ponta | PostgreSQL |
| `npm run test:contract` | Comparação com as respostas do legado | Base carregada e legado ativo |
| `npm run test:all` | Todas as suítes, incluindo contratos | Base carregada e legado ativo |
| `npm run typecheck` e `npm run lint` | Tipos e análise estática | Node.js 24 |

Para os testes de contrato, instale o SDK .NET 8 e inicie o legado em outro terminal a partir da raiz, usando o mesmo banco da API.

```sh
dotnet run --project legado/Legado.csproj
```

Os testes usam `http://localhost:3300` por padrão. Para outro endereço, defina `LEGADO_URL`. Os testes de integração e ponta a ponta usam tabelas temporárias isoladas por sessão.

## Desempenho

Na listagem sem filtros, o legado fazia 61 consultas para 12 reuniões. A nova versão faz uma consulta com agregações por reunião, usando o schema original. O [relatório de performance](docs/performance.md) explica como medir separadamente o efeito dos índices opcionais.
