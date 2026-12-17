import type { INestApplication } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import request from 'supertest';
import { abrirBancoTemporario } from '../fixtures/postgres';
import { iniciarAplicacao } from '../fixtures/aplicacao';

describe('Dashboard HTTP', () => {
  let app: INestApplication;
  let banco: DataSource;
  beforeAll(async () => {
    banco = await abrirBancoTemporario();
    await banco.query(`
      INSERT INTO pg_temp.dashboard_snapshot (planta_id, periodo)
      SELECT 1, '2026-01-01' FROM generate_series(1, 31);
      INSERT INTO pg_temp.planta (id, nome, codigo) VALUES (2, 'Outra', 'O');
      INSERT INTO pg_temp.dashboard_snapshot (planta_id, periodo, oee)
        VALUES (2, '2026-01-02', 85), (2, '2026-01-02', 86);
      INSERT INTO pg_temp.indicador (id, nome) VALUES (2, 'Speed Loss'), (4, 'OEE');
      INSERT INTO pg_temp.indicador_valor (id, planta_id, indicador_id, periodo)
        SELECT n, 2, 1, '2026-01-02' FROM generate_series(2, 9) n;
      INSERT INTO pg_temp.indicador_valor (id, planta_id, indicador_id, periodo) VALUES
        (10, 2, 2, '2026-01-02'), (11, 2, 4, '2026-01-01'), (12, 1, 4, '2026-01-02');
    `);
    app = await iniciarAplicacao(banco);
  });
  afterAll(async () => {
    await app?.close();
    if (banco?.isInitialized) await banco.destroy();
  });

  it.each([['1', 1], ['30', 30], ['0', 10], ['31', 10], ['abc', 10], ['1.5', 10], ['1&dias=2', 10]] as const)(
    'aplica dias=%s e mantém a quantidade de consultas', async (dias, quantidade) => {
      const { body } = await request(app.getHttpServer()).get('/api/dashboard/1?dias=' + dias).expect(200);
      expect(body.snapshots).toHaveLength(quantidade);
      expect(body.snapshots[0].kpis).toEqual([]);
      expect(body.consultas_sql).toBe(3);
    },
  );

  it('preserva os consolidados e não completa KPIs com outra planta ou data', async () => {
    const { body } = await request(app.getHttpServer()).get('/api/dashboard/2').expect(200);
    expect(body.consultas_sql).toBe(3);
    expect(body.snapshots).toMatchObject([{ oee: 86 }, { oee: 85 }]);
    for (const snapshot of body.snapshots) {
      expect(snapshot.kpis.map((k: { medicao_id: number }) => k.medicao_id))
        .toEqual([2, 3, 4, 5, 6, 7, 8, 10]);
      expect(snapshot.kpis[7].nome).toBe('Speed Loss');
    }
  });

  it('devolve o contrato de erro do parâmetro de rota', async () => {
    await request(app.getHttpServer()).get('/api/dashboard/abc').expect(400, { erro: 'ID de planta inválido' });
  });
});
