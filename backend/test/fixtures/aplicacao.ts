import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app.module';
import { configurarAplicacao } from '../../src/configurar-aplicacao';

export async function iniciarAplicacao(banco?: DataSource): Promise<INestApplication> {
  const builder = Test.createTestingModule({ imports: [AppModule] });
  if (banco) builder.overrideProvider(DataSource).useValue(banco);
  const modulo = await builder.compile();
  const app = modulo.createNestApplication();
  configurarAplicacao(app);
  await app.init();
  return app;
}
