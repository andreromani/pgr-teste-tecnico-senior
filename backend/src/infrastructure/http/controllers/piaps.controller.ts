import { ErroConsultaResponseDto, ErroResponseDto } from '../dtos/erro-consulta-response.dto';
import {
  ApiTags, ApiOperation, ApiOkResponse, ApiInternalServerErrorResponse, ApiBadRequestResponse,
} from '@nestjs/swagger';
import { Controller, Get, HttpException, InternalServerErrorException, Query } from '@nestjs/common';
import { ListarPiapsUseCase } from '../../../application/use-cases/piaps/listar-piaps.use-case';
import { MetricasSql } from '../../database/metricas-sql';
import { ListarPiapsQueryDto } from '../dtos/piaps/listar-piaps-query.dto';
import { ListarPiapsResponseDto } from '../dtos/piaps/listar-piaps-response.dto';
import { mapearPiaps } from '../mappers/piap.mapper';

@ApiTags('PIAPS')
@Controller('api/piaps')
export class PiapsController {
  constructor(
    private readonly listarPiaps: ListarPiapsUseCase,
    private readonly metricas: MetricasSql,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listar até 12 PIAPS com escalonamentos e comentários' })
  @ApiOkResponse({ type: ListarPiapsResponseDto })
  @ApiBadRequestResponse({ type: ErroResponseDto, example: { erro: 'Filtro de status inválido' } })
  @ApiInternalServerErrorResponse({
    type: ErroConsultaResponseDto,
    example: { erro: 'Erro ao consultar PIAPS', detalhe: 'Falha ao consultar PIAPS' },
  })
  async listar(@Query() filtros: ListarPiapsQueryDto): Promise<ListarPiapsResponseDto> {
    const inicio = performance.now();

    try {
      const itens = await this.listarPiaps.executar(filtros);
      return mapearPiaps(
        itens,
        Math.floor(performance.now() - inicio),
        this.metricas.consultasNaRequisicao,
      );
    } catch (cause) {
      if (cause instanceof HttpException) throw cause;

      throw new InternalServerErrorException({
        erro: 'Erro ao consultar PIAPS',
        detalhe: 'Falha ao consultar PIAPS',
      }, { cause });
    }
  }
}
