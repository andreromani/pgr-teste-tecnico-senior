import type { INestApplication } from '@nestjs/common';
import { MetricasSql } from './infrastructure/database/metricas-sql';
import { criarPipeValidacao } from './infrastructure/http/validation/criar-excecao-validacao';

export function configurarAplicacao(app: INestApplication): void {
  const metricas = app.get(MetricasSql);
  app.use(metricas.use.bind(metricas));
  app.useGlobalPipes(criarPipeValidacao());
}
