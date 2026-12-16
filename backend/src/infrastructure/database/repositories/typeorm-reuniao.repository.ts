import { Injectable } from '@nestjs/common';
import { DataSource, type SelectQueryBuilder } from 'typeorm';
import type { ReuniaoListada } from '../../../application/dtos/reunioes/reuniao-listada.dto';
import type { FiltrosReuniao } from '../../../application/interfaces/filtros-reuniao.interface';
import { ReuniaoRepository } from '../../../application/repositories/reuniao.repository';
import { PiapOrm } from '../entities/piap.orm';
import { PlanoAcaoOrm } from '../entities/plano-acao.orm';
import { PlantaOrm } from '../entities/planta.orm';
import { ReuniaoUsuarioOrm } from '../entities/reuniao-usuario.orm';
import { ReuniaoOrm } from '../entities/reuniao.orm';

@Injectable()
export class TypeOrmReuniaoRepository extends ReuniaoRepository {
  constructor(private readonly banco: DataSource) {
    super();
  }

  private selecionarPagina(
    { plantaId, nivel, faixa }: FiltrosReuniao,
    limite: number,
  ): SelectQueryBuilder<ReuniaoOrm> {
    const pagina = this.banco.createQueryBuilder(ReuniaoOrm, 'r')
      .select('r.id', 'id')
      .orderBy('r.id', 'ASC')
      .limit(limite);

    if (plantaId) pagina.andWhere('r.plantaId = CAST(:plantaId AS numeric)', { plantaId });
    if (nivel) pagina.andWhere('r.nivel = :nivel', { nivel });
    if (faixa) {
      const [inicio, fim] = faixa;
      const operador = inicio < fim ? 'AND' : 'OR';
      const hora = 'EXTRACT(HOUR FROM r.inicio)';
      pagina.andWhere(`(${hora} >= :inicio ${operador} ${hora} < :fim)`, { inicio, fim });
    }

    return pagina;
  }

  listar(filtros: FiltrosReuniao, limite: number): Promise<ReuniaoListada[]> {
    // Cada agregado produz no máximo uma linha por reunião da página.
    const presenca = this.banco.createQueryBuilder(ReuniaoUsuarioOrm, 'u')
      .select('u.reuniaoId', 'reuniao_id')
      .addSelect('COUNT(*)::int', 'total')
      .addSelect('COUNT(*) FILTER (WHERE u.presente)::int', 'presentes')
      .innerJoin('pagina', 'pag', 'pag.id = u.reuniaoId')
      .groupBy('u.reuniaoId');

    const ocorrencias = this.banco.createQueryBuilder(PiapOrm, 'i')
      .select('i.reuniaoId', 'reuniao_id')
      .addSelect('COUNT(*)::int', 'total')
      .innerJoin('pagina', 'pag', 'pag.id = i.reuniaoId')
      .groupBy('i.reuniaoId');

    const abertos = this.banco.createQueryBuilder(PlanoAcaoOrm, 'a')
      .select('a.reuniaoId', 'reuniao_id')
      .addSelect('COUNT(*)::int', 'total')
      .innerJoin('pagina', 'pag', 'pag.id = a.reuniaoId')
      .where('a.concluido IS NOT TRUE')
      .andWhere("UPPER(COALESCE(a.status, '')) NOT IN ('CONCLUIDO', 'CANCELADO')")
      .groupBy('a.reuniaoId');

    return this.banco.createQueryBuilder(ReuniaoOrm, 'r')
      .addCommonTableExpression(this.selecionarPagina(filtros, limite), 'pagina')
      .addCommonTableExpression(presenca, 'presenca')
      .addCommonTableExpression(ocorrencias, 'ocorrencias')
      .addCommonTableExpression(abertos, 'abertos')
      .innerJoin('pagina', 'pag', 'pag.id = r.id')
      .leftJoin(PlantaOrm, 'p', 'p.id = r.plantaId')
      .leftJoin('presenca', 'u', 'u.reuniao_id = r.id')
      .leftJoin('ocorrencias', 'i', 'i.reuniao_id = r.id')
      .leftJoin('abertos', 'a', 'a.reuniao_id = r.id')
      .select('CAST(r.id AS float8)', 'id')
      .addSelect('COALESCE(r.plantaId, 0)', 'planta_id')
      .addSelect(`CASE WHEN p.id IS NULL THEN 'Unidade #' || COALESCE(r.plantaId, 0)
                  ELSE p.nome || ' (' || p.codigo || ')' END`, 'planta_nome')
      .addSelect("COALESCE(r.nivel, 'N1')", 'nivel')
      .addSelect("TO_CHAR(r.dataReuniao, 'YYYY-MM-DD')", 'data_reuniao')
      .addSelect("COALESCE(r.diaSemana, '')", 'dia_semana')
      .addSelect("COALESCE(TO_CHAR(r.inicio, 'YYYY-MM-DD HH24:MI:SS'), '')", 'inicio')
      .addSelect("COALESCE(TO_CHAR(r.fim, 'YYYY-MM-DD HH24:MI:SS'), '')", 'fim')
      .addSelect("COALESCE(r.status, 'ABERTA')", 'status')
      .addSelect('COALESCE(r.campoTimerSegundos, 0)', 'campo_timer_segundos')
      .addSelect("COALESCE(r.resumoTexto, '')", 'resumo_texto')
      .addSelect('COALESCE(u.total, 0)', 'total_participantes')
      .addSelect('COALESCE(u.presentes, 0)', 'total_presentes')
      .addSelect('COALESCE(i.total, 0)', 'total_piaps')
      .addSelect('COALESCE(a.total, 0)', 'total_planos_abertos')
      .orderBy('r.id', 'ASC')
      .getRawMany<ReuniaoListada>();
  }
}
