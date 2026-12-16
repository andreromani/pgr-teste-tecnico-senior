import { Controller, Get, InternalServerErrorException, Query } from '@nestjs/common';
import { ListarReunioesUseCase } from '../../../application/use-cases/reunioes/listar-reunioes.use-case';
import { MetricasSql } from '../../database/metricas-sql';
import { ListarReunioesQueryDto } from '../dtos/reunioes/listar-reunioes-query.dto';
import { ListarReunioesResponseDto } from '../dtos/reunioes/listar-reunioes-response.dto';
import { ReuniaoItemResponseDto } from '../dtos/reunioes/reuniao-item-response.dto';

@Controller('api/reunioes')
export class ReunioesController {
  constructor(
    private readonly listarReunioes: ListarReunioesUseCase,
    private readonly metricas: MetricasSql,
  ) {}

  @Get()
  async listar(@Query() filtros: ListarReunioesQueryDto): Promise<ListarReunioesResponseDto> {
    const inicio = performance.now();

    try {
      const itens = await this.listarReunioes.executar(filtros);
      return new ListarReunioesResponseDto(
        itens.map((item) => new ReuniaoItemResponseDto(item)),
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
