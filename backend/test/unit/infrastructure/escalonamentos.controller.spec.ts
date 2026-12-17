import { ServiceUnavailableException } from '@nestjs/common';
import type { ListarEscalonamentosUseCase } from '../../../src/application/use-cases/escalonamentos/listar-escalonamentos.use-case';
import type { MetricasSql } from '../../../src/infrastructure/database/metricas-sql';
import { EscalonamentosController } from '../../../src/infrastructure/http/controllers/escalonamentos.controller';

describe('EscalonamentosController', () => {
  const executar = jest.fn();
  const controller = new EscalonamentosController(
    { executar } as unknown as ListarEscalonamentosUseCase, { consultasNaRequisicao: 1 } as MetricasSql,
  );

  it('repassa a exceção HTTP original', async () => {
    const erro = new ServiceUnavailableException();
    executar.mockRejectedValueOnce(erro);
    await expect(controller.listar({})).rejects.toBe(erro);
  });

  it('encaminha os filtros e inclui as métricas', async () => {
    executar.mockResolvedValue([]);
    expect(await controller.listar({ nivelOrigem: 'N1' })).toEqual({
      total: 0, tempo_ms: expect.any(Number), consultas_sql: 1, itens: [],
    });
    expect(executar).toHaveBeenCalledWith({ nivelOrigem: 'N1' });
  });

  it('trata falhas sem expor o SQL', async () => {
    executar.mockRejectedValue(new Error('SQL'));
    await expect(controller.listar({})).rejects.toMatchObject({
      status: 500, response: { erro: 'Erro ao consultar escalonamentos', detalhe: 'Falha ao consultar escalonamentos' },
    });
  });
});
