# Decisões técnicas

## Escopo da API

Adotei como escopo os seis contratos GET da seção 3 do [enunciado](docs/desafio-original.md) e da seção 3 dos [casos de uso](docs/use-cases.md). A seção 2 dos casos de uso descreve as jornadas operacionais que orientam a interpretação dos dados. Como o desafio pede a substituição da API de referência e especifica apenas rotas de consulta, limitei a implementação às operações de leitura.

| Jornada | O que a API entrega | Operações fora do escopo |
| --- | --- | --- |
| Reuniões | Presenças, papéis, tempos por pilar e síntese | Abrir ou encerrar reuniões, registrar presença e operar cronômetros |
| Indicadores | Medições, metas, acumulados, overrides existentes e semáforos | Lançar overrides, recalcular períodos históricos e abrir planos automaticamente |
| PIAPS e escalonamentos | Anomalias, prioridades registradas, comentários e vínculos entre eventos | Cadastrar ocorrências, alterar status, escalonar e enviar notificações |
| Planos de ação | Responsáveis, prazos, status e comentários no resumo da reunião | Criar, atualizar ou concluir planos |

Por exemplo, a seção 2.2 prevê recálculo retroativo. O dashboard exibe o campo `recalculado` armazenado no snapshot. A API não inicia o reprocessamento nem grava resultados. Os cálculos feitos durante as consultas, como a aplicação de um override ao valor real, servem apenas para compor a resposta.

A primeira carga e a criação de índices opcionais são operações administrativas executadas separadamente, sem endpoints HTTP.

## Linguagem do domínio

Mantive os termos de negócio em português para seguir o vocabulário do legado, do banco e dos casos de uso. Por exemplo, a rota de reuniões chama `ListarReunioesUseCase`, que depende de `ReuniaoRepository` e consulta a tabela `reuniao`. Essa correspondência facilita conferir uma regra entre as duas implementações. Os identificadores seguem a grafia sem acentos usada no código original.

## Organização do backend

Escolhi NestJS e TypeScript para declarar os tipos de entrada e saída e concentrar a configuração de dependências no módulo da aplicação.

- **Domain** concentra as regras de turno, tendência e classificação de indicadores. Essas funções podem ser testadas sem HTTP ou banco.
- **Application** coordena os casos de uso e define os contratos de leitura. As classes abstratas dos repositórios também servem como identificadores para a injeção de dependências em tempo de execução.
- **Infrastructure** implementa as consultas e a camada HTTP. Os DTOs de entrada normalizam e validam parâmetros. Os mapeadores montam as respostas, deixando os DTOs de saída responsáveis pela estrutura dos dados.
- **Test** separa os testes unitários, de integração, de ponta a ponta e de contrato. Os testes de contrato comparam respostas com o legado, tratando o tempo e a contagem de consultas separadamente.

O QueryBuilder do TypeORM permite parametrizar filtros e selecionar apenas os campos de cada resposta. A solução usa recursos específicos do PostgreSQL, como agregações JSON e funções de janela. Uma mudança de banco exigiria revisar essas consultas.

## Autenticação e autorização

Mantive as rotas acessíveis sem credenciais, como no legado. O desafio não define um provedor de identidade, perfis de usuário ou regras de acesso por planta. Essa escolha permite testar as duas APIs localmente com as mesmas requisições.

Mesmo com acesso somente de leitura, quem alcança a API pode consultar dados de todas as plantas, incluindo presenças e comentários. Para uso em produção, recomendo integrar a autenticação a um provedor de identidade via OpenID Connect e validar os tokens de acesso na API.

A autorização deve limitar as consultas às plantas permitidas para cada usuário. Na listagem sem filtro, por exemplo, a API deve retornar apenas reuniões dessas plantas. Ao consultar um resumo por ID, deve verificar se o usuário tem acesso à planta da reunião antes de retornar os dados.

## Estratégia por rota

| Consulta | Estratégia |
| --- | --- |
| Reuniões | Selecionar a página e agregar presenças, PIAPS e planos separadamente evita multiplicar as contagens ao combinar coleções. |
| Resumo | Buscar a reunião antes dos detalhes permite encerrar cedo quando o ID não existe. As coleções independentes são consultadas em paralelo, o que pode ocupar mais conexões do pool. |
| Dashboard | Consultar medições e metas para o conjunto de períodos. A numeração por período limita as medições a oito por data. |
| PIAPS | Buscar os autores junto com os PIAPS e consultar escalonamentos e comentários em lote. O limite de cinco comentários vale para cada PIAP. |
| Escalonamentos | Duas junções externas preservam eventos sem PIAP ou sem referência anterior. Uma delas liga a tabela a ela mesma pelo campo `campo_escalonado_id`. |

## Compatibilidade com o legado

### Meta no resumo da reunião

A seção 3.6 de [casos de uso](docs/use-cases.md) pede a meta de cada indicador. O [legado](legado/GerenciadorCrDigital.cs) consultava a meta para registro em memória, mas omitia o campo no JSON de `GET /api/reunioes/:id/resumo`. Para atender à especificação, acrescentei `indicadores[].meta` como número. Clientes que validam um conjunto fechado de propriedades precisam aceitar esse campo adicional.

A consulta associa a planta da reunião, o indicador e a data da medição. Quando há mais de uma meta para essa combinação, o menor ID desempata, como no dashboard. O `DISTINCT ON` por ID da medição evita duplicar indicadores. Se a meta do período estiver ausente ou for inválida, vale a meta padrão do indicador. Zero é válido. A classificação do semáforo continua usando os limites verde e amarelo.

O resumo mantém sete consultas para reuniões existentes. Além das métricas, o teste de contrato exclui apenas o novo campo da comparação com o legado, após validar seu tipo. Testes unitários, de integração e HTTP verificam a escolha do valor.

### Seleção de KPIs no dashboard

A [seção 3.3 dos casos de uso](docs/use-cases.md#33-painel-de-controle-integrado-por-planta) prevê o detalhamento de Delay, Speed Loss, Waste e OEE. O [legado](legado/MotorIndicadoresLegado.cs) usava `LIMIT 8` sem ordenação. Um indicador com várias medições podia ocupar as vagas de outro.

Para cada planta e data, a consulta usa `ROW_NUMBER()` para identificar a medição de menor ID de cada indicador. Uma segunda numeração prioriza essas medições e preenche as vagas restantes com os menores IDs disponíveis, até o limite de oito. A lista final segue a ordem crescente de ID. Se as oito primeiras medições já contemplam todos os indicadores disponíveis, a seleção por ID permanece igual.

A seleção ocorre no PostgreSQL, mantendo as três consultas do dashboard para plantas com snapshots. A estrutura JSON permanece igual, mas os IDs das medições selecionadas podem mudar. O sistema preserva os quatro valores consolidados do snapshot. Quando falta uma medição individual, o indicador fica fora de `kpis`. Nenhum valor é inferido do consolidado ou buscado em outra planta ou data.

Na base fornecida, consulte [a planta 7 com 30 registros](http://localhost:3000/api/dashboard/7?dias=30) e localize 25/12/2026. A primeira medição de Delay (ID 19697) aparece somente na nona posição por ID. Ela entra no lugar de uma repetição de OEE (ID 18552). Speed Loss fica ausente porque não há medição correspondente nessa planta e data.

### Semáforo do OEE

Mantive a classificação do OEE de cada rota. Na base fornecida, os limites de alerta e de excelência são 75% e 85%. O [resumo legado](legado/GerenciadorCrDigital.cs#L691-L707) só verifica a condição de amarelo quando o valor já está abaixo de 75%. Nesse ponto, exige que o valor seja pelo menos 85%. Com esses limites, o amarelo é inalcançável no resumo. O [dashboard legado](legado/MotorIndicadoresLegado.cs#L454-L484) aplica amarelo de 75% inclusive até 85% exclusive.

Para conferir, compare a medição 600 no [resumo da reunião 600](http://localhost:3000/api/reunioes/600/resumo) e no [dashboard da planta 12](http://localhost:3000/api/dashboard/12?dias=20) em 24/12/2026. O valor efetivo de 75,79% aparece em verde no resumo e em amarelo no dashboard, tanto no legado quanto no NestJS.

Aplicar a regra do dashboard ao resumo mudaria de verde para amarelo 4.550 das 16.000 medições de OEE vinculadas a reuniões na base fornecida (28,44%), considerando os overrides válidos. Como essa mudança pode alterar a interpretação de alertas operacionais, recomendo confirmar com a área de negócio se a faixa de alerta deve ser uniforme antes de unificar as regras. Os [testes de domínio](backend/test/unit/domain/indicadores.spec.ts) registram o comportamento atual nos limites de cada faixa.

### Outros comportamentos do legado

No dashboard, `dias` limita a quantidade de registros, inclusive quando uma data se repete.

O backend mantém os campos do contrato, inclusive o nome de serviço retornado pelo health check. Cálculos usados apenas em registros internos do legado, como a prioridade auxiliar dos PIAPS e a profundidade da cadeia de escalonamentos, ficaram fora da implementação. A resposta continua expondo o vínculo com o evento imediatamente anterior.

## Logs HTTP

Cada requisição recebe um identificador gerado pela API. O cabeçalho `X-Request-Id` permite localizar o registro correspondente em `message.requestId` nos logs JSON do NestJS. Para acompanhar os registros, execute `docker compose logs -f backend` na raiz do projeto.

O middleware registra método, modelo da rota, status HTTP, duração e número de consultas SQL. A contagem reutiliza o contexto assíncrono de cada requisição. O tempo do log inclui a validação e o envio da resposta, por isso pode diferir do `tempo_ms` retornado pelo controller.

O logger nativo usa `log` para informação, `warn` para respostas 4xx e conexões interrompidas e `error` para respostas 5xx. Em uma interrupção, o registro traz `interrompida: true` e status nulo.

Ao converter uma falha em HTTP 500, os controllers preservam a exceção original em `cause`. O filtro identifica o tipo da causa e o middleware o inclui em `message.erro` no mesmo registro da requisição. Se não houver causa, o filtro usa o tipo da própria exceção. O log omite a mensagem original e a pilha de chamadas para evitar a exposição de SQL e valores enviados ao banco. A resposta HTTP mantém o formato de erro de cada rota.

## Execução em contêiner

O Dockerfile compila TypeScript em uma etapa separada. A imagem final executa o JavaScript com o usuário `node` e as dependências de produção. O Compose aguarda a disponibilidade do PostgreSQL. O health check da API testa a conexão com o banco, sem verificar a presença dos dados.

O serviço opcional `carga` usa o cliente do PostgreSQL 16 e monta o diretório SQL em modo somente leitura. Ele importa os CSVs versionados em uma única transação e recusa a execução se houver tabelas no schema público. A inicialização normal não chama esse serviço. Os scripts originais permanecem disponíveis para reprodução do ambiente de referência.

## Banco de dados e índices opcionais

A API funciona com o schema e os dados originais do desafio. A redução das consultas por requisição veio da substituição de buscas em laços por junções, agregações e consultas em lote. O TypeORM opera com sincronização de schema e execução automática de migrations desativadas.

Como o enunciado não especifica se a estrutura do banco pode ser alterada, os oito índices propostos ficam em [um script opcional](sql/indices.sql). A inicialização da API não executa esse script. Assim, o avaliador pode comparar as duas implementações no mesmo banco e medir separadamente o efeito dos índices.

Os índices reduzem o número de blocos acessados nas consultas analisadas, com custo adicional de armazenamento e manutenção nas escritas. A [análise dos planos de execução](docs/performance.md) apresenta as medições, as limitações e o procedimento para reproduzir a comparação.
