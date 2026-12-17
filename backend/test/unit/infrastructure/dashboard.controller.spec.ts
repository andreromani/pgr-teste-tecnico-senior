import type { ObterDashboardUseCase } from '../../../src/application/use-cases/dashboard/obter-dashboard.use-case';
import type { MetricasSql } from '../../../src/infrastructure/database/metricas-sql';
import { DashboardController } from '../../../src/infrastructure/http/controllers/dashboard.controller';

function preparar() {
  const executar = jest.fn();
  const controller = new DashboardController(
    { executar } as unknown as ObterDashboardUseCase,
    { consultasNaRequisicao: 2 } as MetricasSql,
  );
  return { controller, executar };
}

describe('DashboardController', () => {
  it('preserva a causa quando o mapeamento falha', async () => {
    const { controller, executar } = preparar();
    executar.mockResolvedValue({ planta: null, snapshots: [] });
    await expect(controller.obter({ plantaId: '1' }, {})).rejects.toMatchObject({
      status: 500, cause: expect.any(TypeError), response: { detalhe: 'Falha ao consultar dashboard' },
    });
  });

  it('encaminha os filtros e responde com as métricas', async () => {
    const { controller, executar } = preparar();
    executar.mockResolvedValue({ planta: { id: 1, nome: 'Beta', codigo: 'B' }, snapshots: [] });
    expect(await controller.obter({ plantaId: '1' }, { dias: 5 })).toMatchObject({
      consultas_sql: 2, snapshots: [],
    });
    expect(executar).toHaveBeenCalledWith('1', 5);
  });

  it('distingue planta inexistente de falha no acesso aos dados', async () => {
    const { controller, executar } = preparar();
    executar.mockResolvedValueOnce(null).mockRejectedValueOnce(new Error('interno'));
    await expect(controller.obter({ plantaId: '8' }, {})).rejects.toMatchObject({ status: 404 });
    await expect(controller.obter({ plantaId: '8' }, {})).rejects.toMatchObject({
      status: 500, response: { detalhe: 'Falha ao consultar dashboard' },
    });
  });
});
