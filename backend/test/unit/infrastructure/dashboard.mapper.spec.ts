import { mapearDashboard } from '../../../src/infrastructure/http/mappers/dashboard.mapper';

it('preserva ordem, métricas e campos públicos do dashboard', () => {
  const snapshot = {
    recalculado: false, id: 4, planta_id: 2, periodo: '2026-02-13', delay: 1,
    speed_loss: 2, waste: 3, oee: 85, tendencia: 'ESTAVEL', kpis: [], interno: true,
  };
  const dto = mapearDashboard({ planta: { id: 2, nome: 'B', codigo: '02' }, snapshots: [snapshot] }, 6, 3);
  expect(Object.keys(dto)).toEqual(['planta', 'tempo_ms', 'consultas_sql', 'snapshots']);
  expect(Object.keys(dto.snapshots[0])).toEqual([
    'id', 'planta_id', 'periodo', 'delay', 'speed_loss', 'waste', 'oee', 'tendencia', 'recalculado', 'kpis',
  ]);
  expect(dto).toMatchObject({ tempo_ms: 6, consultas_sql: 3 });
});
