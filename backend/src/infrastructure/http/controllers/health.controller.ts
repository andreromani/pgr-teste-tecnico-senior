import {
  ApiTags, ApiOperation, ApiOkResponse, ApiInternalServerErrorResponse,
} from '@nestjs/swagger';
import { Controller, Get, HttpException, InternalServerErrorException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { MetricasSql } from '../../database/metricas-sql';
import { HealthResponseDto } from '../dtos/health/health-response.dto';
import { HealthErroResponseDto } from '../dtos/health/health-erro-response.dto';

@ApiTags('Saúde')
@Controller('health')
export class HealthController {
  constructor(
    private readonly banco: DataSource,
    private readonly metricas: MetricasSql,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Verificar a conexão com o PostgreSQL' })
  @ApiOkResponse({ type: HealthResponseDto })
  @ApiInternalServerErrorResponse({ type: HealthErroResponseDto })
  async verificar(): Promise<HealthResponseDto> {
    try {
      const linhas = await this.banco.query('SELECT 1 AS ok');
      if (linhas[0]?.ok !== 1) throw this.bancoIndisponivel();

      return {
        status: 'ok',
        servico: 'cr-digital-legado',
        banco: 'postgres',
        ultimaRequisicaoEm: this.metricas.ultimaRequisicaoEm,
        consultasAcumuladas: this.metricas.consultasAcumuladas,
      };
    } catch (cause) {
      if (cause instanceof HttpException) throw cause;

      throw this.bancoIndisponivel(cause);
    }
  }

  private bancoIndisponivel(cause?: unknown): InternalServerErrorException {
    const erro: HealthErroResponseDto = {
      status: 'erro',
      servico: 'cr-digital-legado',
      banco: 'offline',
      detalhe: 'Falha ao verificar banco',
    };
    return new InternalServerErrorException(erro, { cause });
  }
}
