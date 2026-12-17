import 'reflect-metadata';
import { ConsoleLogger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { obterPorta } from './infrastructure/config/porta';
import { configurarAplicacao } from './configurar-aplicacao';

async function iniciar(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    logger: new ConsoleLogger({ json: true }),
  });
  const porta = obterPorta(process.env.PORT);
  configurarAplicacao(app);
  app.enableShutdownHooks();
  await app.listen(porta);
}

void iniciar();
