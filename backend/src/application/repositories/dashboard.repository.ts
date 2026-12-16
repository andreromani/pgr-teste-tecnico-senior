import type { MedicaoDashboard, PlantaDashboard, SnapshotRegistrado } from '../dtos/dashboard/dashboard.dto';

export abstract class DashboardRepository {
  abstract buscarPlanta(id: string): Promise<PlantaDashboard | null>;
  abstract listarSnapshots(plantaId: number, limite: number): Promise<SnapshotRegistrado[]>;
  abstract listarMedicoes(plantaId: number, periodos: string[]): Promise<MedicaoDashboard[]>;
}
