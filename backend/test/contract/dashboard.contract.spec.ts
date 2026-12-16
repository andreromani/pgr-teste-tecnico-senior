import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { iniciarAplicacao } from '../fixtures/aplicacao';

describe('Dashboard comparado com o legado', () => {
  let app: INestApplication;
  beforeAll(async () => { app = await iniciarAplicacao(); });
  afterAll(async () => { await app?.close(); });

  it.each([
    ['2', 200], ['2?dias=1', 200], ['1?dias=5', 200], ['abc', 400], ['999999', 404],
  ] as const)('GET /api/dashboard/%s', async (parametro, status) => {
    const rota = '/api/dashboard/' + parametro;
    const original = await request(process.env.LEGADO_URL ?? 'http://localhost:3300').get(rota).expect(status);
    const novo = await request(app.getHttpServer()).get(rota).expect(status);
    if (status === 200) {
      expect(novo.body.consultas_sql).toBe(3);
      expect(novo.body.tempo_ms).toEqual(expect.any(Number));
      original.body.tempo_ms = novo.body.tempo_ms;
      original.body.consultas_sql = novo.body.consultas_sql;
    }
    expect(novo.body).toEqual(original.body);
    expect(JSON.stringify(novo.body)).toEqual(JSON.stringify(original.body));
  });
});
