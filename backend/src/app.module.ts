import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { configurarBanco } from './infrastructure/database/banco';
import { MetricasSql } from './infrastructure/database/metricas-sql';
import { HealthController } from './infrastructure/http/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: configurarBanco,
    }),
  ],
  controllers: [HealthController],
  providers: [MetricasSql],
})
export class AppModule {}
