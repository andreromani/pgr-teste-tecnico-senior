import { EventEmitter } from 'node:events';
import type { IncomingMessage } from 'node:http';
import type { DataSource } from 'typeorm';
import { MetricasSql } from '../../../src/infrastructure/database/metricas-sql';
import { LogRequisicao, type Resposta } from '../../../src/infrastructure/http/log-requisicao';

describe('Log de requisição', () => {
  const metricas = new MetricasSql({ subscribers: [] } as unknown as DataSource);
  const logger = { log: jest.fn(), warn: jest.fn(), error: jest.fn() };
  const middleware = new LogRequisicao(metricas, logger);

  beforeEach(() => { jest.clearAllMocks(); });

  function iniciar(statusCode: number, consultas = 0, finalizada = true) {
    const req = { method: 'GET', url: '/api/reunioes?token=segredo' } as IncomingMessage;
    const setHeader = jest.fn();
    const res = Object.assign(new EventEmitter(), {
      statusCode, setHeader, writableFinished: finalizada,
    }) as unknown as Resposta;
    metricas.use(req, res, () => middleware.use(req, res, () => {
      for (let i = 0; i < consultas; i++) metricas.beforeQuery();
    }));
    expect(setHeader).toHaveBeenCalledWith('X-Request-Id', expect.any(String));
    return { res, id: setHeader.mock.calls[0][1] };
  }

  it('mantém IDs e contagens quando as respostas terminam em ordem inversa', () => {
    const a = iniciar(200, 1);
    const b = iniciar(200, 7);
    expect(a.id).not.toBe(b.id);
    b.res.emit('close');
    a.res.emit('close');
    expect(logger.log).toHaveBeenNthCalledWith(1, expect.objectContaining({ requestId: b.id, consultas_sql: 7 }));
    expect(logger.log).toHaveBeenNthCalledWith(2, expect.objectContaining({ requestId: a.id, consultas_sql: 1 }));
  });

  it('omite a URL original em rotas desconhecidas', () => {
    iniciar(404).res.emit('close');
    expect(logger.warn).toHaveBeenCalledWith(expect.objectContaining({ path: null, statusCode: 404 }));
    expect(JSON.stringify(logger.warn.mock.calls)).not.toContain('segredo');
  });

  it('registra falhas do servidor como erro', () => {
    iniciar(503).res.emit('close');
    expect(logger.error).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 503 }));
  });

  it('distingue conexão interrompida de sucesso', () => {
    iniciar(200, 0, false).res.emit('close');
    expect(logger.warn).toHaveBeenCalledWith(expect.objectContaining({ interrompida: true, statusCode: null }));
    expect(logger.log).not.toHaveBeenCalled();
  });
});
