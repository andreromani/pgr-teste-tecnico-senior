import type { DataSource } from 'typeorm';
import { TypeOrmDashboardRepository } from '../../../src/infrastructure/database/repositories/typeorm-dashboard.repository';
import { abrirBancoTemporario } from '../../fixtures/postgres';

describe('Dashboard no PostgreSQL', () => {
  let banco: DataSource;
  let repositorio: TypeOrmDashboardRepository;
  beforeAll(async () => {
    banco = await abrirBancoTemporario();
    repositorio = new TypeOrmDashboardRepository(banco);
    await banco.query(`
      INSERT INTO pg_temp.planta (id, nome, codigo) VALUES (2, 'Outra', 'O');
      INSERT INTO pg_temp.dashboard_snapshot (id, planta_id, periodo)
        VALUES (1, 1, '2026-01-01'), (2, 1, '2026-01-02'), (3, 1, '2026-01-02'), (4, 2, '2026-01-02');
      INSERT INTO pg_temp.indicador_valor (id, planta_id, indicador_id, periodo)
        SELECT n, 1, 1, '2026-01-01' FROM generate_series(2, 11) n;
      INSERT INTO pg_temp.indicador_valor (id, planta_id, indicador_id, periodo)
        VALUES (12, 1, 1, '2026-01-02'), (13, 2, 1, '2026-01-02');
      INSERT INTO pg_temp.meta_indicador (id, planta_id, indicador_id, periodo, valor)
        VALUES (2, 1, 1, '2026-01-01', '90'), (1, 1, 1, '2026-01-01', '80'), (3, 2, 1, '2026-01-02', '70');
    `);
  });
  afterAll(async () => { await banco?.destroy(); });

  it('ordena por data e id e aplica o limite antes da composição', async () => {
    expect((await repositorio.listarSnapshots(1, 2)).map(s => s.id)).toEqual([3, 2]);
    expect(await repositorio.buscarPlanta('9')).toBeNull();
  });

  it('seleciona até oito medições por data e a primeira meta da mesma planta', async () => {
    const itens = await repositorio.listarMedicoes(1, ['2026-01-01', '2026-01-02']);
    expect(itens.map(m => m.medicao_id)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 12]);
    expect(itens[0].meta_periodo).toBe('80');
    expect(itens[8].meta_periodo).toBeNull();
  });
});
