import { Injectable, NestMiddleware } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import { DataSource, EntitySubscriberInterface } from 'typeorm';

@Injectable()
export class MetricasSql implements EntitySubscriberInterface, NestMiddleware {
  private readonly contexto = new AsyncLocalStorage<{ consultas: number }>();
  private total = 0;
  private ultimaRequisicao: string | null = null;

  constructor(banco: DataSource) {
    banco.subscribers.push(this);
  }

  use(_req: unknown, _res: unknown, next: () => void): void {
    this.ultimaRequisicao = new Date().toISOString();
    this.contexto.run({ consultas: 0 }, next);
  }

  beforeQuery(): void {
    const atual = this.contexto.getStore();
    if (!atual) return;
    atual.consultas++;
    this.total++;
  }

  get consultasNaRequisicao(): number {
    return this.contexto.getStore()?.consultas ?? 0;
  }

  get consultasAcumuladas(): number {
    return this.total;
  }

  get ultimaRequisicaoEm(): string | null {
    return this.ultimaRequisicao;
  }
}
