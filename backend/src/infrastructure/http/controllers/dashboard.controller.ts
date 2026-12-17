import { ErroConsultaResponseDto, ErroResponseDto } from '../dtos/erro-consulta-response.dto';
import {
  ApiTags, ApiOperation, ApiOkResponse, ApiInternalServerErrorResponse, ApiBadRequestResponse, ApiNotFoundResponse,
} from '@nestjs/swagger';
import { Controller, Get, HttpException, InternalServerErrorException, NotFoundException, Param, Query } from '@nestjs/common';
import { ObterDashboardUseCase } from '../../../application/use-cases/dashboard/obter-dashboard.use-case';
import { MetricasSql } from '../../database/metricas-sql';
import { DashboardParamsDto } from '../dtos/dashboard/dashboard-params.dto';
import { DashboardQueryDto } from '../dtos/dashboard/dashboard-query.dto';
import { DashboardResponseDto } from '../dtos/dashboard/dashboard-response.dto';
import { mapearDashboard } from '../mappers/dashboard.mapper';

@ApiTags('Dashboard')
@Controller('api/dashboard')
export class DashboardController {
  constructor(
    private readonly obterDashboard: ObterDashboardUseCase,
    private readonly metricas: MetricasSql,
  ) {}

  @Get(':plantaId')
  @ApiOperation({ summary: 'Consultar o histórico de indicadores da planta' })
  @ApiOkResponse({ type: DashboardResponseDto })
  @ApiBadRequestResponse({ type: ErroResponseDto, example: { erro: 'ID de planta inválido' } })
  @ApiNotFoundResponse({ type: ErroResponseDto, example: { erro: 'Planta não encontrada' } })
  @ApiInternalServerErrorResponse({
    type: ErroConsultaResponseDto,
    example: { erro: 'Erro ao carregar dashboard da planta', detalhe: 'Falha ao consultar dashboard' },
  })
  async obter(
    @Param() parametros: DashboardParamsDto,
    @Query() filtros: DashboardQueryDto,
  ): Promise<DashboardResponseDto> {
    const inicio = performance.now();

    try {
      const dados = await this.obterDashboard.executar(parametros.plantaId, filtros.dias);
      if (!dados) {
        throw new NotFoundException({ erro: 'Planta não encontrada' });
      }

      return mapearDashboard(
        dados,
        Math.floor(performance.now() - inicio),
        this.metricas.consultasNaRequisicao,
      );
    } catch (cause) {
      if (cause instanceof HttpException) throw cause;

      throw new InternalServerErrorException({
        erro: 'Erro ao carregar dashboard da planta',
        detalhe: 'Falha ao consultar dashboard',
      }, { cause });
    }
  }
}
