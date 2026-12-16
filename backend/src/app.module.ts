import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { configurarBanco } from './infrastructure/database/banco';
import { MetricasSql } from './infrastructure/database/metricas-sql';
import { HealthController } from './infrastructure/http/controllers/health.controller';
import { ListarReunioesUseCase } from './application/use-cases/reunioes/listar-reunioes.use-case';
import { ReuniaoRepository } from './application/repositories/reuniao.repository';
import { TypeOrmReuniaoRepository } from './infrastructure/database/repositories/typeorm-reuniao.repository';
import { ReunioesController } from './infrastructure/http/controllers/reunioes.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: configurarBanco,
    }),
  ],
  controllers: [HealthController, ReunioesController],
  providers: [
    MetricasSql,
    { provide: ReuniaoRepository, useClass: TypeOrmReuniaoRepository },
    {
      provide: ListarReunioesUseCase,
      inject: [ReuniaoRepository],
      useFactory: (repositorio: ReuniaoRepository): ListarReunioesUseCase =>
        new ListarReunioesUseCase(repositorio),
    },
  ],
})
export class AppModule {}
