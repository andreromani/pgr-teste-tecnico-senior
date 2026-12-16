import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { entidades } from './entities';

export function configurarBanco(config: ConfigService): TypeOrmModuleOptions {
  const porta = config.get<string>('PGR_DB_PORT', '55432');
  if (!/^\d+$/.test(porta) || Number(porta) < 1 || Number(porta) > 65535) {
    throw new Error('PGR_DB_PORT deve ser um número inteiro entre 1 e 65535');
  }

  return {
    type: 'postgres',
    host: config.get('PGR_DB_HOST', 'localhost'),
    port: Number(porta),
    database: config.get('PGR_DB_NAME', 'pgr_teste'),
    username: config.get('PGR_DB_USER', 'pgr_dev'),
    password: config.get('PGR_DB_PASSWORD', 'pgr_dev_password'),
    entities: entidades,
    synchronize: false,
    migrationsRun: false,
    installExtensions: false,
    connectTimeoutMS: 3000,
    retryAttempts: 2,
  };
}
