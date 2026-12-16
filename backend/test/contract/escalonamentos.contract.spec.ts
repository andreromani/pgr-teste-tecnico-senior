import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { iniciarAplicacao } from '../fixtures/aplicacao';

describe('Escalonamentos comparados com o legado', () => {
  let app: INestApplication;
  beforeAll(async () => { app = await iniciarAplicacao(); });
  afterAll(async () => { await app?.close(); });

  it.each([
    ['', 200], ['?nivelOrigem=n1', 200], ['?nivelDestino=N5', 200],
    ['?nivelOrigem=n4&nivelDestino=N5', 200], ['?nivelOrigem=N5&nivelDestino=N1', 200],
    ['?nivelOrigem=N0', 400], ['?nivelDestino=N6', 400], ['?nivelDestino=x&nivelOrigem=x', 400],
    ['?nivelOrigem=N1&nivelOrigem=N2', 400], ['?nivelDestino=%20', 200],
  ] as const)('GET /api/escalonamentos%s', async (parametro, status) => {
    const rota = '/api/escalonamentos' + parametro;
    const original = await request(process.env.LEGADO_URL ?? 'http://localhost:3300').get(rota).expect(status);
    const novo = await request(app.getHttpServer()).get(rota).expect(status);
    if (status === 200) {
      expect(novo.body.consultas_sql).toBe(1);
      expect(novo.body.tempo_ms).toEqual(expect.any(Number));
      original.body.tempo_ms = novo.body.tempo_ms;
      original.body.consultas_sql = novo.body.consultas_sql;
    }
    expect(novo.body).toEqual(original.body);
    expect(JSON.stringify(novo.body)).toEqual(JSON.stringify(original.body));
  });
});
