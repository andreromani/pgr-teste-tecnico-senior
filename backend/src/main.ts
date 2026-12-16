import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { obterPorta } from './infrastructure/config/porta';
import { MetricasSql } from './infrastructure/database/metricas-sql';

async function iniciar(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const porta = obterPorta(process.env.PORT);
  const metricas = app.get(MetricasSql);
  app.use(metricas.use.bind(metricas));
  app.enableShutdownHooks();
  await app.listen(porta);
}

void iniciar();
