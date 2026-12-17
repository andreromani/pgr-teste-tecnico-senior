import { ErroConsultaResponseDto, ErroResponseDto } from '../dtos/erro-consulta-response.dto';
import {
  ApiTags, ApiOperation, ApiOkResponse, ApiInternalServerErrorResponse, ApiBadRequestResponse, ApiNotFoundResponse,
} from '@nestjs/swagger';
import { Controller, Get, HttpException, InternalServerErrorException, NotFoundException, Param, Query } from '@nestjs/common';
import { ObterResumoReuniaoUseCase } from '../../../application/use-cases/reunioes/obter-resumo-reuniao.use-case';
import { ResumoReuniaoParamsDto } from '../dtos/reunioes/resumo-reuniao-params.dto';
import { ResumoReuniaoResponseDto } from '../dtos/reunioes/resumo-reuniao-response.dto';
import { ListarReunioesUseCase } from '../../../application/use-cases/reunioes/listar-reunioes.use-case';
import { MetricasSql } from '../../database/metricas-sql';
import { ListarReunioesQueryDto } from '../dtos/reunioes/listar-reunioes-query.dto';
import { niveis } from '../validation/niveis';
import { ErroFiltroReuniaoResponseDto } from '../dtos/reunioes/erro-filtro-reuniao-response.dto';
import { ListarReunioesResponseDto } from '../dtos/reunioes/listar-reunioes-response.dto';
import { mapearListagem } from '../mappers/reuniao.mapper';
import { mapearResumo } from '../mappers/resumo-reuniao.mapper';

@ApiTags('Reuniões')
@Controller('api/reunioes')
export class ReunioesController {
  constructor(
    private readonly listarReunioes: ListarReunioesUseCase,
    private readonly obterResumo: ObterResumoReuniaoUseCase,
    private readonly metricas: MetricasSql,
  ) {}

  @Get(':id/resumo')
  @ApiOperation({ summary: 'Consultar o resumo da reunião' })
  @ApiOkResponse({ type: ResumoReuniaoResponseDto })
  @ApiBadRequestResponse({ type: ErroResponseDto, example: { erro: 'ID de reunião inválido' } })
  @ApiNotFoundResponse({ type: ErroResponseDto, example: { erro: 'Reunião não encontrada' } })
  @ApiInternalServerErrorResponse({
    type: ErroConsultaResponseDto,
    example: { erro: 'Erro ao montar resumo da reunião', detalhe: 'Falha ao consultar reunião' },
  })
  async resumo(@Param() parametros: ResumoReuniaoParamsDto): Promise<ResumoReuniaoResponseDto> {
    const inicio = performance.now();

    try {
      const dados = await this.obterResumo.executar(parametros.id);
      if (!dados) {
        throw new NotFoundException({ erro: 'Reunião não encontrada' });
      }

      return mapearResumo(
        dados,
        Math.floor(performance.now() - inicio),
        this.metricas.consultasNaRequisicao,
      );
    } catch (cause) {
      if (cause instanceof HttpException) throw cause;

      throw new InternalServerErrorException({
        erro: 'Erro ao montar resumo da reunião',
        detalhe: 'Falha ao consultar reunião',
      }, { cause });
    }
  }

  @Get()
  @ApiOperation({ summary: 'Listar até 12 reuniões por ID crescente' })
  @ApiOkResponse({ type: ListarReunioesResponseDto })
  @ApiBadRequestResponse({ type: ErroFiltroReuniaoResponseDto, examples: {
    planta: { summary: 'Planta', value: { erro: 'plantaId inválido', valor_recebido: 'abc' } },
    nivel: { summary: 'Nível', value: { erro: 'nivel inválido', valores_aceitos: niveis } },
  } })
  @ApiInternalServerErrorResponse({
    type: ErroConsultaResponseDto,
    example: { erro: 'Erro ao listar reuniões', detalhe: 'Falha ao consultar reuniões' },
  })
  async listar(@Query() filtros: ListarReunioesQueryDto): Promise<ListarReunioesResponseDto> {
    const inicio = performance.now();

    try {
      const itens = await this.listarReunioes.executar(filtros);
      return mapearListagem(
        itens,
        Math.floor(performance.now() - inicio),
        this.metricas.consultasNaRequisicao,
      );
    } catch (cause) {
      if (cause instanceof HttpException) throw cause;

      throw new InternalServerErrorException({
        erro: 'Erro ao listar reuniões',
        detalhe: 'Falha ao consultar reuniões',
      }, { cause });
    }
  }
}
