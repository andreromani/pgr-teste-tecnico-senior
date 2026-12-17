import { Logger, NestMiddleware } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { MetricasSql } from '../database/metricas-sql';

type Requisicao = IncomingMessage & { route?: { path: string } };
export type Resposta = ServerResponse & { tipoErro?: string };

export class LogRequisicao implements NestMiddleware {
  constructor(
    private readonly metricas: MetricasSql,
    private readonly logger: Pick<Logger, 'log' | 'warn' | 'error'> = new Logger('HTTP'),
  ) {}

  use(req: Requisicao, res: Resposta, next: () => void): void {
    const inicio = performance.now();
    const requestId = randomUUID();
    res.setHeader('X-Request-Id', requestId);

    // O evento close também cobre desconexões antes do fim da resposta.
    res.once('close', AsyncLocalStorage.bind(() => {
      const statusCode = res.writableFinished ? res.statusCode : null;
      const registro = {
        requestId,
        method: req.method,
        path: req.route?.path ?? null,
        statusCode,
        tempo_ms: Math.round(performance.now() - inicio),
        consultas_sql: this.metricas.consultasNaRequisicao,
        erro: res.tipoErro,
      };
      if (statusCode === null) this.logger.warn({ ...registro, interrompida: true });
      else if (statusCode >= 500) this.logger.error(registro);
      else if (statusCode >= 400) this.logger.warn(registro);
      else this.logger.log(registro);
    }));
    next();
  }
}
