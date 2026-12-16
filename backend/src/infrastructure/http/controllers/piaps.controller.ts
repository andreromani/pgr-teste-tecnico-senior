import { Controller, Get, InternalServerErrorException, Query } from '@nestjs/common';
import { ListarPiapsUseCase } from '../../../application/use-cases/piaps/listar-piaps.use-case';
import { MetricasSql } from '../../database/metricas-sql';
import { ListarPiapsQueryDto } from '../dtos/piaps/listar-piaps-query.dto';
import type { ListarPiapsResponseDto } from '../dtos/piaps/listar-piaps-response.dto';
import { mapearPiaps } from '../mappers/piap.mapper';

@Controller('api/piaps')
export class PiapsController {
  constructor(
    private readonly listarPiaps: ListarPiapsUseCase,
    private readonly metricas: MetricasSql,
  ) {}

  @Get()
  async listar(@Query() filtros: ListarPiapsQueryDto): Promise<ListarPiapsResponseDto> {
    const inicio = performance.now();
    try {
      const itens = await this.listarPiaps.executar(filtros);
      return mapearPiaps(itens, Math.floor(performance.now() - inicio), this.metricas.consultasNaRequisicao);
    } catch {
      throw new InternalServerErrorException({
        erro: 'Erro ao consultar PIAPS',
        detalhe: 'Falha ao consultar PIAPS',
      });
    }
  }
}
