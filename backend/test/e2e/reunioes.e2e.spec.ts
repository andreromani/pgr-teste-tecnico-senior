import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { DataSource } from 'typeorm';
import { iniciarAplicacao } from '../fixtures/aplicacao';
import { abrirBancoTemporario } from '../fixtures/postgres';

describe('API com PostgreSQL temporário', () => {
  let app: INestApplication;
  let banco: DataSource;
  beforeAll(async () => {
    banco = await abrirBancoTemporario();
    app = await iniciarAplicacao(banco);
  });
  afterAll(async () => {
    await app?.close();
    if (banco?.isInitialized) await banco.destroy();
  });

  it('verifica o banco e contabiliza a consulta de saúde', async () => {
    const { body } = await request(app.getHttpServer()).get('/health').expect(200);
    expect(body).toMatchObject({ status: 'ok', banco: 'postgres', ultimaRequisicaoEm: expect.any(String) });
    expect(body.consultasAcumuladas).toBeGreaterThanOrEqual(1);
  });

  it('normaliza os parâmetros e contabiliza uma única consulta', async () => {
    const { body } = await request(app.getHttpServer())
      .get('/api/reunioes?plantaId=1&nivel=n2&turno=manha').expect(200);
    expect(body).toMatchObject({
      total: 1, consultas_sql: 1, itens: [{ id: 1, nivel: 'N2', total_planos_abertos: 1 }],
    });
  });

  it('aplica o override no resumo e mantém as métricas da requisição', async () => {
    const { body } = await request(app.getHttpServer()).get('/api/reunioes/1/resumo').expect(200);
    expect(body).toMatchObject({
      consultas_sql: 7, tempo_total_pilares_segundos: 42,
      indicadores: [{ real: 10, valor_efetivo: 0, meta: 8, semaforo: 'VERDE' }],
    });
  });

  it('diferencia parâmetros inválidos de reunião inexistente', async () => {
    const api = request(app.getHttpServer());
    await api.get('/api/reunioes/abc/resumo').expect(400, { erro: 'ID de reunião inválido' });
    await api.get('/api/reunioes/999/resumo').expect(404, { erro: 'Reunião não encontrada' });
    await api.get('/api/reunioes?plantaId=abc').expect(400, { erro: 'plantaId inválido', valor_recebido: 'abc' });
  });
});
