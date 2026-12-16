import { Controller, Get, InternalServerErrorException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { MetricasSql } from '../database/metricas-sql';

@Controller('health')
export class HealthController {
  constructor(
    private readonly banco: DataSource,
    private readonly metricas: MetricasSql,
  ) {}

  @Get()
  async verificar() {
    const servico = 'cr-digital-legado';
    const disponivel = await this.banco.query('SELECT 1 AS ok')
      .then((linhas) => linhas[0]?.ok === 1)
      .catch(() => false);

    if (!disponivel) {
      throw new InternalServerErrorException({
        status: 'erro',
        servico,
        banco: 'offline',
        detalhe: 'Falha ao verificar banco',
      });
    }

    return {
      status: 'ok',
      servico,
      banco: 'postgres',
      ultimaRequisicaoEm: this.metricas.ultimaRequisicaoEm,
      consultasAcumuladas: this.metricas.consultasAcumuladas,
    };
  }
}
