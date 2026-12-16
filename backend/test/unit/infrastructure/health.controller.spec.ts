import type { DataSource } from 'typeorm';
import { HealthController } from '../../../src/infrastructure/http/controllers/health.controller';
import type { MetricasSql } from '../../../src/infrastructure/database/metricas-sql';

describe('HealthController', () => {
  function preparar() {
    const query = jest.fn();
    const metricas = { consultasAcumuladas: 3, ultimaRequisicaoEm: null } as MetricasSql;
    const controller = new HealthController({ query } as unknown as DataSource, metricas);
    return { controller, query };
  }

  it('retorna a identificação e a contagem após a consulta', async () => {
    const { controller, query } = preparar();
    query.mockResolvedValue([{ ok: 1 }]);
    await expect(controller.verificar()).resolves.toEqual({
      status: 'ok', banco: 'postgres', servico: 'cr-digital-legado',
      ultimaRequisicaoEm: null, consultasAcumuladas: 3,
    });
    expect(query).toHaveBeenCalledTimes(1);
  });

  it('trata uma resposta vazia como indisponibilidade', async () => {
    const { controller, query } = preparar();
    query.mockResolvedValue([]);
    await expect(controller.verificar()).rejects.toMatchObject({ status: 500 });
  });

  it('não expõe detalhes internos do driver', async () => {
    const { controller, query } = preparar();
    query.mockRejectedValue(new Error('detalhes internos'));
    await expect(controller.verificar()).rejects.toMatchObject({
      status: 500,
      response: { status: 'erro', banco: 'offline', detalhe: 'Falha ao verificar banco' },
    });
  });
});
