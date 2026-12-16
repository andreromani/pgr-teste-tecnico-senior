import { mapearEscalonamentos } from '../../../src/infrastructure/http/mappers/escalonamento.mapper';

it('mapeia total e métricas da listagem de escalonamentos', () => {
  expect(mapearEscalonamentos([], 7, 1)).toEqual({ total: 0, tempo_ms: 7, consultas_sql: 1, itens: [] });
});
