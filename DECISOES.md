# Decisões técnicas

## Banco de dados e índices opcionais

A API funciona com o schema e os dados originais do desafio. A redução das consultas por requisição veio da substituição de buscas em laços por junções, agregações e consultas em lote. O TypeORM opera com sincronização de schema e execução automática de migrations desativadas.

Como o enunciado não especifica se a estrutura do banco pode ser alterada, os oito índices propostos ficam em [um script opcional](sql/indices.sql). A inicialização da API não executa esse script. Assim, o avaliador pode comparar as duas implementações no mesmo banco e medir separadamente o efeito dos índices.

Os índices reduzem o número de blocos acessados nas consultas analisadas, com custo adicional de armazenamento e manutenção nas escritas. A [análise dos planos de execução](docs/performance.md) apresenta as medições, as limitações e o procedimento para reproduzir a comparação.
