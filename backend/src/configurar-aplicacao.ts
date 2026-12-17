import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { MetricasSql } from './infrastructure/database/metricas-sql';
import { criarPipeValidacao } from './infrastructure/http/validation/criar-excecao-validacao';

export function configurarAplicacao(app: INestApplication): void {
  const metricas = app.get(MetricasSql);
  app.use(metricas.use.bind(metricas));
  app.useGlobalPipes(criarPipeValidacao());

  const configuracao = new DocumentBuilder()
    .setTitle('CR Digital')
    .setDescription('Consultas de rotinas industriais. Os tempos são medidos em milissegundos.')
    .setVersion('0.1.0')
    .build();
  SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, configuracao), {
    customSiteTitle: 'CR Digital | API',
    swaggerOptions: { defaultModelsExpandDepth: -1, validatorUrl: null },
  });
}
