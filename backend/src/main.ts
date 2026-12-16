import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { obterPorta } from './infrastructure/config/porta';

async function iniciar(): Promise<void> {
  const porta = obterPorta(process.env.PORT);
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  await app.listen(porta);
}

void iniciar();
