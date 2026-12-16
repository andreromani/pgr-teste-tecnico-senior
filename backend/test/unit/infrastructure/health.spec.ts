import { DataSource } from 'typeorm';
import { HealthController } from '../../../src/infrastructure/http/controllers/health.controller';
import { MetricasSql } from '../../../src/infrastructure/database/metricas-sql';

function preparar() {
  const banco = new DataSource({ type: 'postgres' });
  const metricas = new MetricasSql(banco);
  const consulta = jest.spyOn(banco, 'query');
  return { controller: new HealthController(banco, metricas), metricas, consulta };
}

describe('Disponibilidade do banco', () => {
  it('confirma a resposta do PostgreSQL', async () => {
    const { controller, consulta } = preparar();
    consulta.mockResolvedValue([{ ok: 1 }]);
    await expect(controller.verificar()).resolves.toMatchObject({
      status: 'ok', banco: 'postgres', servico: 'cr-digital-legado',
    });
  });

  it('retorna 500 sem expor detalhes do driver', async () => {
    const { controller, consulta } = preparar();
    consulta.mockRejectedValue(new Error('detalhes internos'));
    await expect(controller.verificar()).rejects.toMatchObject({
      status: 500,
      response: { status: 'erro', banco: 'offline', detalhe: 'Falha ao verificar banco' },
    });
  });

  it('isola contadores simultâneos e soma as consultas do processo', async () => {
    const { metricas } = preparar();
    const executar = (quantidade: number) => new Promise<number>((resolve) => {
      metricas.use(null, null, async () => {
        for (let i = 0; i < quantidade; i++) {
          await Promise.resolve();
          metricas.beforeQuery();
        }
        resolve(metricas.consultasNaRequisicao);
      });
    });
    expect(await Promise.all([executar(2), executar(3)])).toEqual([2, 3]);
    expect(metricas.consultasAcumuladas).toBe(5);
  });
});
