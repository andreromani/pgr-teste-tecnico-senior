import type { DataSource } from 'typeorm';
import { MetricasSql } from '../../../src/infrastructure/database/metricas-sql';

describe('Métricas SQL', () => {
  function preparar() {
    const banco = { subscribers: [] } as unknown as DataSource;
    return new MetricasSql(banco);
  }

  it('ignora consultas de inicialização fora de uma requisição', () => {
    const metricas = preparar();
    metricas.beforeQuery();
    expect(metricas.consultasNaRequisicao).toBe(0);
    expect(metricas.consultasAcumuladas).toBe(0);
    expect(metricas.ultimaRequisicaoEm).toBeNull();
  });

  it('isola requisições intercaladas e acumula o total do processo', async () => {
    const metricas = preparar();
    const executar = (quantidade: number) => new Promise<number>((resolve) => {
      metricas.use(null, null, async () => {
        for (let i = 0; i < quantidade; i++) {
          await Promise.resolve();
          metricas.beforeQuery();
        }
        resolve(metricas.consultasNaRequisicao);
      });
    });
    expect(await Promise.all([executar(2), executar(3)])).toEqual([2, 3]);
    expect(metricas.consultasAcumuladas).toBe(5);
    expect(metricas.consultasNaRequisicao).toBe(0);
    expect(metricas.ultimaRequisicaoEm).toBeTruthy();
  });
});
