import { EscalonamentoRepository } from './application/repositories/escalonamento.repository';
import { ListarEscalonamentosUseCase } from './application/use-cases/escalonamentos/listar-escalonamentos.use-case';
import { TypeOrmEscalonamentoRepository } from './infrastructure/database/repositories/typeorm-escalonamento.repository';
import { EscalonamentosController } from './infrastructure/http/controllers/escalonamentos.controller';
import { Module } from '@nestjs/common';
import { PiapRepository } from './application/repositories/piap.repository';
import { ListarPiapsUseCase } from './application/use-cases/piaps/listar-piaps.use-case';
import { TypeOrmPiapRepository } from './infrastructure/database/repositories/typeorm-piap.repository';
import { PiapsController } from './infrastructure/http/controllers/piaps.controller';
import { DashboardRepository } from './application/repositories/dashboard.repository';
import { ObterDashboardUseCase } from './application/use-cases/dashboard/obter-dashboard.use-case';
import { TypeOrmDashboardRepository } from './infrastructure/database/repositories/typeorm-dashboard.repository';
import { DashboardController } from './infrastructure/http/controllers/dashboard.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { configurarBanco } from './infrastructure/database/banco';
import { MetricasSql } from './infrastructure/database/metricas-sql';
import { HealthController } from './infrastructure/http/controllers/health.controller';
import { ListarReunioesUseCase } from './application/use-cases/reunioes/listar-reunioes.use-case';
import { ReuniaoRepository } from './application/repositories/reuniao.repository';
import { TypeOrmReuniaoRepository } from './infrastructure/database/repositories/typeorm-reuniao.repository';
import { ReunioesController } from './infrastructure/http/controllers/reunioes.controller';
import { ResumoReuniaoRepository } from './application/repositories/resumo-reuniao.repository';
import { ObterResumoReuniaoUseCase } from './application/use-cases/reunioes/obter-resumo-reuniao.use-case';
import { TypeOrmResumoReuniaoRepository } from './infrastructure/database/repositories/typeorm-resumo-reuniao.repository';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: configurarBanco,
    }),
  ],
  controllers: [HealthController, ReunioesController, DashboardController, PiapsController, EscalonamentosController],
  providers: [
    { provide: EscalonamentoRepository, useClass: TypeOrmEscalonamentoRepository },
    {
      provide: ListarEscalonamentosUseCase,
      inject: [EscalonamentoRepository],
      useFactory: (repositorio: EscalonamentoRepository): ListarEscalonamentosUseCase =>
        new ListarEscalonamentosUseCase(repositorio),
    },
    { provide: PiapRepository, useClass: TypeOrmPiapRepository },
    {
      provide: ListarPiapsUseCase,
      inject: [PiapRepository],
      useFactory: (repositorio: PiapRepository): ListarPiapsUseCase =>
        new ListarPiapsUseCase(repositorio),
    },
    MetricasSql,
    { provide: DashboardRepository, useClass: TypeOrmDashboardRepository },
    {
      provide: ObterDashboardUseCase,
      inject: [DashboardRepository],
      useFactory: (repositorio: DashboardRepository): ObterDashboardUseCase =>
        new ObterDashboardUseCase(repositorio),
    },
    { provide: ResumoReuniaoRepository, useClass: TypeOrmResumoReuniaoRepository },
    {
      provide: ObterResumoReuniaoUseCase,
      inject: [ResumoReuniaoRepository],
      useFactory: (repositorio: ResumoReuniaoRepository): ObterResumoReuniaoUseCase =>
        new ObterResumoReuniaoUseCase(repositorio),
    },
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
