import { classificarIndicador, converterNumeroLegado } from '../../../domain/indicadores';
import { obterTendencia } from '../../../domain/tendencia';
import type { Dashboard, KpiDashboard, MedicaoDashboard } from '../../dtos/dashboard/dashboard.dto';
import type { DashboardRepository } from '../../repositories/dashboard.repository';

function apurar(m: MedicaoDashboard): KpiDashboard {
  const override = converterNumeroLegado(m.override_valor);
  const efetivo = override ?? m.real;
  return {
    medicao_id: m.medicao_id,
    indicador_id: m.indicador_id,
    nome: m.nome,
    unidade: m.unidade,
    real: m.real,
    acumulado: m.acumulado,
    override_valor: override,
    valor_efetivo: efetivo,
    meta: converterNumeroLegado(m.meta_periodo) ?? m.meta_padrao,
    tipo_periodo: m.tipo_periodo?.trim() ? m.tipo_periodo : 'DIA',
    origem: m.origem,
    semaforo: m.tem_definicao
      ? classificarIndicador(m.nome, efetivo, m.limite_verde, m.limite_amarelo, 'dashboard')
      : 'VERDE',
  };
}

export class ObterDashboardUseCase {
  constructor(private readonly repositorio: DashboardRepository) {}

  async executar(plantaId: string, dias?: number): Promise<Dashboard | null> {
    const planta = await this.repositorio.buscarPlanta(plantaId);
    if (!planta) return null;

    // Apesar do nome, dias limita registros, inclusive quando uma data se repete.
    const limite = dias && Number.isInteger(dias) && dias >= 1 && dias <= 30 ? dias : 10;
    const registros = await this.repositorio.listarSnapshots(planta.id, limite);
    const periodos = [...new Set(registros.map(r => r.periodo).filter(Boolean))];
    const medicoes = periodos.length ? await this.repositorio.listarMedicoes(planta.id, periodos) : [];
    const porPeriodo = new Map<string, KpiDashboard[]>();
    for (const medicao of medicoes) {
      const grupo = porPeriodo.get(medicao.periodo) ?? [];
      grupo.push(apurar(medicao));
      porPeriodo.set(medicao.periodo, grupo);
    }

    const snapshots = registros.map(({ kpi_json, ...registro }, indice) => ({
      ...registro,
      tendencia: obterTendencia(kpi_json, registro.oee, registros[indice - 1]?.oee),
      kpis: porPeriodo.get(registro.periodo) ?? [],
    }));
    return { planta, snapshots };
  }
}
