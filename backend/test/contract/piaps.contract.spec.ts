import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { iniciarAplicacao } from '../fixtures/aplicacao';

describe('PIAPS comparados com o legado', () => {
  let app: INestApplication;
  beforeAll(async () => { app = await iniciarAplicacao(); });
  afterAll(async () => { await app?.close(); });

  it.each([
    ['', 200], ['?status=aberto&top3=sim', 200], ['?top3=0', 200], ['?top3=x', 200],
    ['?status=INEXISTENTE', 200], ['?status=em%20analise', 400], ['?status=a&status=b', 400],
  ] as const)('GET /api/piaps%s', async (parametro, status) => {
    const rota = '/api/piaps' + parametro;
    const original = await request(process.env.LEGADO_URL ?? 'http://localhost:3300').get(rota).expect(status);
    const novo = await request(app.getHttpServer()).get(rota).expect(status);
    if (status === 200) {
      expect(novo.body.consultas_sql).toBe(original.body.total ? 3 : 1);
      expect(novo.body.tempo_ms).toEqual(expect.any(Number));
      original.body.tempo_ms = novo.body.tempo_ms;
      original.body.consultas_sql = novo.body.consultas_sql;
    }
    expect(novo.body).toEqual(original.body);
    expect(JSON.stringify(novo.body)).toEqual(JSON.stringify(original.body));
  });
});
