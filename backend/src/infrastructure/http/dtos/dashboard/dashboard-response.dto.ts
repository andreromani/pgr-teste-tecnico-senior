import type { PlantaDashboard, SnapshotDashboard } from '../../../../application/dtos/dashboard/dashboard.dto';

export class DashboardResponseDto {
  readonly planta!: PlantaDashboard;
  readonly tempo_ms!: number;
  readonly consultas_sql!: number;
  readonly snapshots!: SnapshotDashboard[];
}
