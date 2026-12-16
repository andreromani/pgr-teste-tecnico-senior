import type { Semaforo } from '../../../domain/indicadores';

export interface PlantaDashboard {
  id: number;
  nome: string;
  codigo: string;
}

interface Fotografia {
  id: number;
  planta_id: number;
  periodo: string;
  delay: number;
  speed_loss: number;
  waste: number;
  oee: number;
  recalculado: boolean;
}

export interface SnapshotRegistrado extends Fotografia {
  kpi_json: unknown;
}

interface Medicao {
  medicao_id: number;
  indicador_id: number;
  nome: string;
  unidade: string;
  real: number;
  acumulado: number;
  tipo_periodo: string | null;
  origem: string;
}

export interface MedicaoDashboard extends Medicao {
  periodo: string;
  override_valor: string | null;
  meta_periodo: string | null;
  meta_padrao: number;
  limite_verde: number;
  limite_amarelo: number;
  tem_definicao: boolean;
}

export interface KpiDashboard extends Medicao {
  override_valor: number | null;
  valor_efetivo: number;
  meta: number;
  tipo_periodo: string;
  semaforo: Semaforo;
}

export interface SnapshotDashboard extends Fotografia {
  tendencia: string;
  kpis: KpiDashboard[];
}

export interface Dashboard {
  planta: PlantaDashboard;
  snapshots: SnapshotDashboard[];
}
