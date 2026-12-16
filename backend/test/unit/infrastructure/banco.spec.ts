import { ConfigService } from '@nestjs/config';
import { configurarBanco } from '../../../src/infrastructure/database/banco';

describe('Configuração PostgreSQL', () => {
  it.each(['0', '65536', '5432abc', ''])('rejeita a porta %s', (porta) => {
    expect(() => configurarBanco(new ConfigService({ PGR_DB_PORT: porta }))).toThrow('PGR_DB_PORT');
  });

  it('respeita a configuração sem alterar o schema ao conectar', () => {
    const config = new ConfigService({ PGR_DB_PORT: '5439', PGR_DB_NAME: 'teste' });
    expect(configurarBanco(config)).toMatchObject({
      type: 'postgres', database: 'teste', port: 5439,
      synchronize: false, migrationsRun: false, installExtensions: false,
    });
  });
});
