import { Controller, Get, InternalServerErrorException, Query } from '@nestjs/common';
import { ListarEscalonamentosUseCase } from '../../../application/use-cases/escalonamentos/listar-escalonamentos.use-case';
import { MetricasSql } from '../../database/metricas-sql';
import { ListarEscalonamentosQueryDto } from '../dtos/escalonamentos/listar-escalonamentos-query.dto';
import type { ListarEscalonamentosResponseDto } from '../dtos/escalonamentos/listar-escalonamentos-response.dto';
import { mapearEscalonamentos } from '../mappers/escalonamento.mapper';

@Controller('api/escalonamentos')
export class EscalonamentosController {
  constructor(
    private readonly listarEscalonamentos: ListarEscalonamentosUseCase,
    private readonly metricas: MetricasSql,
  ) {}

  @Get()
  async listar(@Query() filtros: ListarEscalonamentosQueryDto): Promise<ListarEscalonamentosResponseDto> {
    const inicio = performance.now();
    try {
      const itens = await this.listarEscalonamentos.executar(filtros);
      return mapearEscalonamentos(itens, Math.floor(performance.now() - inicio), this.metricas.consultasNaRequisicao);
    } catch {
      throw new InternalServerErrorException({
        erro: 'Erro ao consultar escalonamentos',
        detalhe: 'Falha ao consultar escalonamentos',
      });
    }
  }
}
