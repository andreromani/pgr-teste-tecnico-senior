import { Controller, Get, InternalServerErrorException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { MetricasSql } from '../../database/metricas-sql';
import { HealthResponseDto } from '../dtos/health/health-response.dto';
import { HealthErroResponseDto } from '../dtos/health/health-erro-response.dto';

@Controller('health')
export class HealthController {
  constructor(
    private readonly banco: DataSource,
    private readonly metricas: MetricasSql,
  ) {}

  @Get()
  async verificar(): Promise<HealthResponseDto> {
    const disponivel = await this.banco.query('SELECT 1 AS ok')
      .then((linhas) => linhas[0]?.ok === 1)
      .catch(() => false);

    if (!disponivel) {
      throw new InternalServerErrorException(new HealthErroResponseDto());
    }

    return new HealthResponseDto(this.metricas.ultimaRequisicaoEm, this.metricas.consultasAcumuladas);
  }
}
