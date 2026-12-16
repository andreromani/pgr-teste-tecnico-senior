import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { MedicaoDashboard, PlantaDashboard, SnapshotRegistrado } from '../../../application/dtos/dashboard/dashboard.dto';
import { DashboardRepository } from '../../../application/repositories/dashboard.repository';
import { DashboardSnapshotOrm } from '../entities/dashboard-snapshot.orm';
import { IndicadorOrm } from '../entities/indicador.orm';
import { IndicadorValorOrm } from '../entities/indicador-valor.orm';
import { MetaIndicadorOrm } from '../entities/meta-indicador.orm';
import { PlantaOrm } from '../entities/planta.orm';

@Injectable()
export class TypeOrmDashboardRepository extends DashboardRepository {
  constructor(private readonly banco: DataSource) {
    super();
  }

  async buscarPlanta(id: string): Promise<PlantaDashboard | null> {
    const planta = await this.banco.createQueryBuilder(PlantaOrm, 'p')
      .select('p.id', 'id')
      .addSelect('p.nome', 'nome')
      .addSelect('p.codigo', 'codigo')
      .where('p.id = CAST(:id AS numeric)', { id })
      .getRawOne<PlantaDashboard>();
    return planta ?? null;
  }

  listarSnapshots(plantaId: number, limite: number): Promise<SnapshotRegistrado[]> {
    return this.banco.createQueryBuilder(DashboardSnapshotOrm, 's')
      .select('CAST(s.id AS float8)', 'id')
      .addSelect('s.plantaId', 'planta_id')
      .addSelect("COALESCE(TO_CHAR(s.periodo, 'YYYY-MM-DD'), '')", 'periodo')
      .addSelect('COALESCE(s.delay, 0)', 'delay')
      .addSelect('COALESCE(s.speedLoss, 0)', 'speed_loss')
      .addSelect('COALESCE(s.waste, 0)', 'waste')
      .addSelect('COALESCE(s.oee, 0)', 'oee')
      .addSelect('s.kpiJson', 'kpi_json')
      .addSelect('COALESCE(s.recalculado, false)', 'recalculado')
      .where('s.plantaId = :plantaId', { plantaId })
      .orderBy('s.periodo', 'DESC')
      .addOrderBy('s.id', 'DESC')
      .limit(limite)
      .getRawMany<SnapshotRegistrado>();
  }

  listarMedicoes(plantaId: number, periodos: string[]): Promise<MedicaoDashboard[]> {
    // Limita cada período antes dos joins. O menor ID desempata metas duplicadas.
    const medicoes = this.banco.createQueryBuilder(IndicadorValorOrm, 'v')
      .select('v.id', 'id')
      .addSelect('ROW_NUMBER() OVER (PARTITION BY v.periodo ORDER BY v.id)', 'posicao')
      .where('v.plantaId = :plantaId', { plantaId })
      .andWhere('v.periodo IN (:...periodos)', { periodos });

    const metas = this.banco.createQueryBuilder(MetaIndicadorOrm, 'm')
      .distinctOn(['m.periodo', 'm.indicadorId'])
      .select('m.periodo', 'periodo')
      .addSelect('m.indicadorId', 'indicador_id')
      .addSelect('m.valor', 'valor')
      .addSelect('m.tipoPeriodo', 'tipo_periodo')
      .where('m.plantaId = :plantaId', { plantaId })
      .andWhere('m.periodo IN (:...periodos)', { periodos })
      .orderBy('m.periodo')
      .addOrderBy('m.indicadorId')
      .addOrderBy('m.id');

    return this.banco.createQueryBuilder(IndicadorValorOrm, 'v')
      .addCommonTableExpression(medicoes, 'numeradas')
      .addCommonTableExpression(metas, 'metas')
      .innerJoin('numeradas', 'n', 'n.id = v.id AND n.posicao <= 8')
      .leftJoin(IndicadorOrm, 'i', 'i.id = v.indicadorId')
      .leftJoin('metas', 'm', 'm.periodo = v.periodo AND m.indicador_id = v.indicadorId')
      .select('CAST(v.id AS float8)', 'medicao_id')
      .addSelect('COALESCE(v.indicadorId, 0)', 'indicador_id')
      .addSelect("TO_CHAR(v.periodo, 'YYYY-MM-DD')", 'periodo')
      .addSelect("COALESCE(i.nome, 'Desconhecido')", 'nome')
      .addSelect("COALESCE(i.unidade, '%')", 'unidade')
      .addSelect('COALESCE(v.real, 0)', 'real')
      .addSelect('COALESCE(v.acumulado, 0)', 'acumulado')
      .addSelect('v.overrideValor', 'override_valor')
      .addSelect("COALESCE(v.origem, 'SISTEMA')", 'origem')
      .addSelect('m.valor', 'meta_periodo')
      .addSelect('m.tipo_periodo', 'tipo_periodo')
      .addSelect('COALESCE(i.meta, 0)', 'meta_padrao')
      .addSelect('COALESCE(i.limiteVerde, 0)', 'limite_verde')
      .addSelect('COALESCE(i.limiteAmarelo, 0)', 'limite_amarelo')
      .addSelect('i.id IS NOT NULL', 'tem_definicao')
      .orderBy('v.periodo')
      .addOrderBy('v.id')
      .getRawMany<MedicaoDashboard>();
  }
}
