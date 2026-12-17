import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { iniciarAplicacao } from '../fixtures/aplicacao';

const legado = process.env.LEGADO_URL ?? 'http://localhost:3300';
let app: INestApplication;
beforeAll(async () => { app = await iniciarAplicacao(); });
afterAll(async () => { await app?.close(); });

function semMetricas(resposta: Record<string, unknown>) {
  const dados = { ...resposta };
  delete dados.tempo_ms;
  delete dados.consultas_sql;
  return dados;
}

async function comparar(rota: string, status: number, consultas: number) {
  const original = await request(legado).get(rota).expect(status);
  const novo = await request(app.getHttpServer()).get(rota).expect(status);
  const dados = semMetricas(novo.body);
  const esperado = semMetricas(original.body);
  if (status === 200 && rota.endsWith('/resumo')) {
    // A seção 3.6 exige meta. Apenas esse campo adicional é retirado da comparação.
    for (const indicador of dados.indicadores as Record<string, unknown>[]) {
      expect(indicador.meta).toEqual(expect.any(Number));
      delete indicador.meta;
    }
  }
  expect(dados).toEqual(esperado);
  // A comparação estrutural sozinha não verifica a ordem das propriedades.
  expect(JSON.stringify(dados)).toBe(JSON.stringify(esperado));
  if (status === 200) expect(novo.body.consultas_sql).toBe(consultas);
}

describe('Compatibilidade com o legado', () => {
  it.each([
    ['', 200], ['?plantaId=2&nivel=n4', 200], ['?turno=A', 200],
    ['?turno=tarde', 200], ['?turno=NOITE', 200], ['?turno=X', 200],
    ['?plantaId=999999', 200], ['?plantaId=abc', 400], ['?nivel=N6', 400],
    ['?plantaId=1&plantaId=2', 400], ['?nivel=N1&nivel=N1', 400],
    ['?plantaId=%20abc%20&nivel=xx', 400], ['?plantaId=&nivel=%20&extra=1', 200],
    ['?plantaId=%202%20&nivel=%20n4%20&turno=b', 200],
  ] as const)('GET /api/reunioes%s', async (filtros, status) => {
    await comparar('/api/reunioes' + filtros, status, 1);
  });

  it.each([
    ['1', 200], ['2', 200], ['4', 200], ['10', 200], ['20000', 200],
    ['0002', 200], ['abc', 400], ['-1', 400], ['999999', 404],
    ['9223372036854775807', 404], ['9223372036854775808', 404],
  ] as const)('GET /api/reunioes/%s/resumo', async (id, status) => {
    await comparar(`/api/reunioes/${id}/resumo`, status, 7);
  });
});
