import { Controller, Get, InternalServerErrorException, NotFoundException, Param, Query } from '@nestjs/common';
import { ObterResumoReuniaoUseCase } from '../../../application/use-cases/reunioes/obter-resumo-reuniao.use-case';
import { ResumoReuniaoParamsDto } from '../dtos/reunioes/resumo-reuniao-params.dto';
import { ResumoReuniaoResponseDto } from '../dtos/reunioes/resumo-reuniao-response.dto';
import { ListarReunioesUseCase } from '../../../application/use-cases/reunioes/listar-reunioes.use-case';
import { MetricasSql } from '../../database/metricas-sql';
import { ListarReunioesQueryDto } from '../dtos/reunioes/listar-reunioes-query.dto';
import { ListarReunioesResponseDto } from '../dtos/reunioes/listar-reunioes-response.dto';
import { mapearListagem } from '../mappers/reuniao.mapper';
import { mapearResumo } from '../mappers/resumo-reuniao.mapper';

@Controller('api/reunioes')
export class ReunioesController {
  constructor(
    private readonly listarReunioes: ListarReunioesUseCase,
    private readonly obterResumo: ObterResumoReuniaoUseCase,
    private readonly metricas: MetricasSql,
  ) {}

  @Get(':id/resumo')
  async resumo(@Param() parametros: ResumoReuniaoParamsDto): Promise<ResumoReuniaoResponseDto> {
    const inicio = performance.now();
    const dados = await this.obterResumo.executar(parametros.id).catch(() => {
      throw new InternalServerErrorException({
        erro: 'Erro ao montar resumo da reunião',
        detalhe: 'Falha ao consultar reunião',
      });
    });
    if (!dados) throw new NotFoundException({ erro: 'Reunião não encontrada' });
    return mapearResumo(
      dados, Math.floor(performance.now() - inicio), this.metricas.consultasNaRequisicao,
    );
  }

  @Get()
  async listar(@Query() filtros: ListarReunioesQueryDto): Promise<ListarReunioesResponseDto> {
    const inicio = performance.now();

    try {
      const itens = await this.listarReunioes.executar(filtros);
      return mapearListagem(
        itens,
        Math.floor(performance.now() - inicio),
        this.metricas.consultasNaRequisicao,
      );
    } catch {
      throw new InternalServerErrorException({
        erro: 'Erro ao listar reuniões',
        detalhe: 'Falha ao consultar reuniões',
      });
    }
  }
}
