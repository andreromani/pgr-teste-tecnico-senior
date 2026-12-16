import type { Dashboard } from '../../../application/dtos/dashboard/dashboard.dto';
import type { DashboardResponseDto } from '../dtos/dashboard/dashboard-response.dto';

export function mapearDashboard(dados: Dashboard, tempoMs: number, consultasSql: number): DashboardResponseDto {
  const { id, nome, codigo } = dados.planta;
  return {
    planta: { id, nome, codigo },
    tempo_ms: tempoMs,
    consultas_sql: consultasSql,
    snapshots: dados.snapshots.map(s => ({
      id: s.id,
      planta_id: s.planta_id,
      periodo: s.periodo,
      delay: s.delay,
      speed_loss: s.speed_loss,
      waste: s.waste,
      oee: s.oee,
      tendencia: s.tendencia,
      recalculado: s.recalculado,
      kpis: s.kpis,
    })),
  };
}
