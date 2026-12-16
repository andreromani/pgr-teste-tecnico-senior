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

  it('devolve o contrato de erro do parâmetro de rota', async () => {
    await request(app.getHttpServer()).get('/api/dashboard/abc').expect(400, { erro: 'ID de planta inválido' });
  });
});
