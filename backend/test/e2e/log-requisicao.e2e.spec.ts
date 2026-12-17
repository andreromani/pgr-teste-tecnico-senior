import { Controller, Get, INestApplication, Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { configurarAplicacao } from '../../src/configurar-aplicacao';
import { MetricasSql } from '../../src/infrastructure/database/metricas-sql';
import { iniciarAplicacao } from '../fixtures/aplicacao';

describe('Falhas de banco tratadas pelos controllers', () => {
  let app: INestApplication;

  beforeAll(async () => {
    class FalhaBanco extends Error {}
    const falhar = (): never => { throw new FalhaBanco('SQL confidencial'); };
    app = await iniciarAplicacao({
      subscribers: [], query: falhar, createQueryBuilder: falhar,
    } as unknown as DataSource);
  });
  afterEach(() => { jest.restoreAllMocks(); });
  afterAll(async () => { await app.close(); });

  it.each([
    ['/health', 'verificar banco'],
    ['/api/reunioes', 'consultar reuniões'],
    ['/api/reunioes/1/resumo', 'consultar reunião'],
    ['/api/dashboard/2', 'consultar dashboard'],
    ['/api/piaps', 'consultar PIAPS'],
    ['/api/escalonamentos', 'consultar escalonamentos'],
  ])('registra só o tipo da causa no GET %s', async (rota, operacao) => {
    const log = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const resposta = await request(app.getHttpServer()).get(rota).expect(500);
    expect(resposta.body.detalhe).toBe('Falha ao ' + operacao);
    expect(resposta.text).not.toMatch(/FalhaBanco|confidencial|cause|stack/);
    expect(log).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith(expect.objectContaining({
      requestId: resposta.headers['x-request-id'], statusCode: 500, erro: 'FalhaBanco',
    }));
    expect(JSON.stringify(log.mock.calls)).not.toContain('confidencial');
  });
});

@Controller('teste')
class TesteController {
  constructor(private readonly metricas: MetricasSql) {}

  @Get('erro')
  falhar(): never {
    throw new TypeError('SQL confidencial');
  }

  @Get(':id')
  consultar(): { ok: boolean } {
    this.metricas.beforeQuery();
    return { ok: true };
  }
}

describe('Logs HTTP', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const modulo = await Test.createTestingModule({
      controllers: [TesteController],
      providers: [MetricasSql, { provide: DataSource, useValue: { subscribers: [] } }],
    }).compile();
    app = modulo.createNestApplication();
    configurarAplicacao(app);
    await app.init();
  });
  afterEach(() => { jest.restoreAllMocks(); });
  afterAll(async () => { await app.close(); });

  it('correlaciona o cabeçalho com o log e omite valores da URL', async () => {
    const log = jest.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
    const resposta = await request(app.getHttpServer()).get('/teste/123?token=segredo')
      .expect('X-Request-Id', /^[0-9a-f-]{36}$/).expect(200, { ok: true });
    expect(log).toHaveBeenCalledWith(expect.objectContaining({
      requestId: resposta.headers['x-request-id'], method: 'GET', path: '/teste/:id',
      statusCode: 200, consultas_sql: 1, tempo_ms: expect.any(Number),
    }));
    expect(JSON.stringify(log.mock.calls)).not.toContain('segredo');
  });

  it('registra uma única falha sem expor o conteúdo da exceção', async () => {
    const log = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const resposta = await request(app.getHttpServer()).get('/teste/erro')
      .expect(500, { statusCode: 500, message: 'Internal server error' });
    expect(log).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith(expect.objectContaining({
      requestId: resposta.headers['x-request-id'], statusCode: 500, erro: 'TypeError',
    }));
    expect(JSON.stringify(log.mock.calls)).not.toContain('confidencial');
  });
});
