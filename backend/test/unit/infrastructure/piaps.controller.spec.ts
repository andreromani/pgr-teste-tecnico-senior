import { ServiceUnavailableException } from '@nestjs/common';
import type { ListarPiapsUseCase } from '../../../src/application/use-cases/piaps/listar-piaps.use-case';
import type { MetricasSql } from '../../../src/infrastructure/database/metricas-sql';
import { PiapsController } from '../../../src/infrastructure/http/controllers/piaps.controller';

describe('PiapsController', () => {
  const executar = jest.fn();
  const controller = new PiapsController(
    { executar } as unknown as ListarPiapsUseCase, { consultasNaRequisicao: 1 } as MetricasSql,
  );

  it('repassa a exceção HTTP original', async () => {
    const erro = new ServiceUnavailableException();
    executar.mockRejectedValueOnce(erro);
    await expect(controller.listar({})).rejects.toBe(erro);
  });

  it('encaminha os filtros e inclui as métricas', async () => {
    executar.mockResolvedValue([]);
    expect(await controller.listar({ top3: false })).toEqual({
      total: 0, tempo_ms: expect.any(Number), consultas_sql: 1, itens: [],
    });
    expect(executar).toHaveBeenCalledWith({ top3: false });
  });

  it('trata falhas sem expor o SQL', async () => {
    executar.mockRejectedValue(new Error('SQL'));
    await expect(controller.listar({})).rejects.toMatchObject({
      status: 500, response: { erro: 'Erro ao consultar PIAPS', detalhe: 'Falha ao consultar PIAPS' },
    });
  });
});
