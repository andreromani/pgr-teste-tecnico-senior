import { ServiceUnavailableException } from '@nestjs/common';
import type { ListarReunioesUseCase } from '../../../src/application/use-cases/reunioes/listar-reunioes.use-case';
import type { ObterResumoReuniaoUseCase } from '../../../src/application/use-cases/reunioes/obter-resumo-reuniao.use-case';
import type { MetricasSql } from '../../../src/infrastructure/database/metricas-sql';
import { ReunioesController } from '../../../src/infrastructure/http/controllers/reunioes.controller';

function preparar() {
  const listar = jest.fn();
  const resumo = jest.fn();
  const controller = new ReunioesController(
    { executar: listar } as unknown as ListarReunioesUseCase,
    { executar: resumo } as unknown as ObterResumoReuniaoUseCase,
    { consultasNaRequisicao: 7 } as MetricasSql,
  );
  return { controller, listar, resumo };
}

describe('ReunioesController', () => {
  it('preserva a causa quando o mapeamento do resumo falha', async () => {
    const { controller, resumo } = preparar();
    resumo.mockResolvedValue({ reuniao: null });
    await expect(controller.resumo({ id: '1' })).rejects.toMatchObject({
      status: 500, cause: expect.any(TypeError), response: { detalhe: 'Falha ao consultar reunião' },
    });
  });

  it('repassa a exceção HTTP original da listagem', async () => {
    const { controller, listar } = preparar();
    const erro = new ServiceUnavailableException();
    listar.mockRejectedValue(erro);
    await expect(controller.listar({})).rejects.toBe(erro);
  });

  it('repassa filtros e não expõe campos internos da listagem', async () => {
    const { controller, listar } = preparar();
    listar.mockResolvedValue([{ id: 4, nivel: 'N4', interno: true }]);
    const dto = await controller.listar({ nivel: 'N4' });
    expect(listar).toHaveBeenCalledWith({ nivel: 'N4' });
    expect(dto.total).toBe(1);
    expect(dto.itens[0]).toMatchObject({ id: 4, nivel: 'N4' });
    expect(dto.itens[0]).not.toHaveProperty('interno');
  });

  it('inclui as métricas e o conteúdo do resumo', async () => {
    const { controller, resumo } = preparar();
    resumo.mockResolvedValue({
      reuniao: { id: 2 }, indicadores: [], tempo_total_pilares_segundos: 42,
      participantes: [], pilares: [], planos_acao: [], piaps: [], comentarios: [],
    });
    const dto = await controller.resumo({ id: '2' });
    expect(resumo).toHaveBeenCalledWith('2');
    expect(dto).toMatchObject({ reuniao: { id: 2 }, consultas_sql: 7, tempo_total_pilares_segundos: 42 });
  });

  it('distingue reunião ausente de falha de consulta', async () => {
    const { controller, resumo } = preparar();
    resumo.mockResolvedValue(null);
    await expect(controller.resumo({ id: '9' })).rejects.toMatchObject({
      status: 404, response: { erro: 'Reunião não encontrada' },
    });
  });

  it.each(['listar', 'resumo'] as const)('protege os detalhes de falha em %s', async (rota) => {
    const { controller, listar, resumo } = preparar();
    const falha = new Error('senha do banco');
    listar.mockRejectedValue(falha);
    resumo.mockRejectedValue(falha);
    const resposta = rota === 'listar' ? controller.listar({}) : controller.resumo({ id: '1' });
    await expect(resposta).rejects.toMatchObject({
      status: 500, response: { detalhe: expect.not.stringContaining(falha.message) },
    });
  });
});
