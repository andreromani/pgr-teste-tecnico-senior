import { mapearPiaps } from '../../../src/infrastructure/http/mappers/piap.mapper';

it('mapeia total e métricas da listagem de PIAPS', () => {
  expect(mapearPiaps([], 7, 1)).toEqual({ total: 0, tempo_ms: 7, consultas_sql: 1, itens: [] });
});
