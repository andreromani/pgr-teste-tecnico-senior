import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { obterPorta } from './infrastructure/config/porta';
import { configurarAplicacao } from './configurar-aplicacao';

async function iniciar(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const porta = obterPorta(process.env.PORT);
  configurarAplicacao(app);
  app.enableShutdownHooks();
  await app.listen(porta);
}

void iniciar();
