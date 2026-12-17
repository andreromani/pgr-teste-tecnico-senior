import { ErroConsultaResponseDto, ErroResponseDto } from '../dtos/erro-consulta-response.dto';
import {
  ApiTags, ApiOperation, ApiOkResponse, ApiInternalServerErrorResponse, ApiBadRequestResponse,
} from '@nestjs/swagger';
import { Controller, Get, HttpException, InternalServerErrorException, Query } from '@nestjs/common';
import { ListarEscalonamentosUseCase } from '../../../application/use-cases/escalonamentos/listar-escalonamentos.use-case';
import { MetricasSql } from '../../database/metricas-sql';
import { ListarEscalonamentosQueryDto } from '../dtos/escalonamentos/listar-escalonamentos-query.dto';
import { ListarEscalonamentosResponseDto } from '../dtos/escalonamentos/listar-escalonamentos-response.dto';
import { mapearEscalonamentos } from '../mappers/escalonamento.mapper';

@ApiTags('Escalonamentos')
@Controller('api/escalonamentos')
export class EscalonamentosController {
  constructor(
    private readonly listarEscalonamentos: ListarEscalonamentosUseCase,
    private readonly metricas: MetricasSql,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listar até 15 eventos com o vínculo anterior' })
  @ApiOkResponse({ type: ListarEscalonamentosResponseDto })
  @ApiBadRequestResponse({ type: ErroResponseDto, examples: {
    origem: { summary: 'Origem', value: { erro: 'nivelOrigem inválido' } },
    destino: { summary: 'Destino', value: { erro: 'nivelDestino inválido' } },
  } })
  @ApiInternalServerErrorResponse({
    type: ErroConsultaResponseDto,
    example: { erro: 'Erro ao consultar escalonamentos', detalhe: 'Falha ao consultar escalonamentos' },
  })
  async listar(@Query() filtros: ListarEscalonamentosQueryDto): Promise<ListarEscalonamentosResponseDto> {
    const inicio = performance.now();

    try {
      const itens = await this.listarEscalonamentos.executar(filtros);
      return mapearEscalonamentos(
        itens,
        Math.floor(performance.now() - inicio),
        this.metricas.consultasNaRequisicao,
      );
    } catch (cause) {
      if (cause instanceof HttpException) throw cause;

      throw new InternalServerErrorException({
        erro: 'Erro ao consultar escalonamentos',
        detalhe: 'Falha ao consultar escalonamentos',
      }, { cause });
    }
  }
}
