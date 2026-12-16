import { Controller, Get, InternalServerErrorException, NotFoundException, Param, Query } from '@nestjs/common';
import { ObterDashboardUseCase } from '../../../application/use-cases/dashboard/obter-dashboard.use-case';
import { MetricasSql } from '../../database/metricas-sql';
import { DashboardParamsDto } from '../dtos/dashboard/dashboard-params.dto';
import { DashboardQueryDto } from '../dtos/dashboard/dashboard-query.dto';
import type { DashboardResponseDto } from '../dtos/dashboard/dashboard-response.dto';
import { mapearDashboard } from '../mappers/dashboard.mapper';

@Controller('api/dashboard')
export class DashboardController {
  constructor(
    private readonly obterDashboard: ObterDashboardUseCase,
    private readonly metricas: MetricasSql,
  ) {}

  @Get(':plantaId')
  async obter(
    @Param() parametros: DashboardParamsDto,
    @Query() filtros: DashboardQueryDto,
  ): Promise<DashboardResponseDto> {
    const inicio = performance.now();
    const dados = await this.obterDashboard.executar(parametros.plantaId, filtros.dias).catch(() => {
      throw new InternalServerErrorException({
        erro: 'Erro ao carregar dashboard da planta',
        detalhe: 'Falha ao consultar dashboard',
      });
    });
    if (!dados) throw new NotFoundException({ erro: 'Planta não encontrada' });
    return mapearDashboard(dados, Math.floor(performance.now() - inicio), this.metricas.consultasNaRequisicao);
  }
}
