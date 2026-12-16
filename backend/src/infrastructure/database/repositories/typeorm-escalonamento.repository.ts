import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type {
  EscalonamentoListadoDto, ListarEscalonamentosInput,
} from '../../../application/dtos/escalonamentos/escalonamento.dto';
import { EscalonamentoRepository } from '../../../application/repositories/escalonamento.repository';
import { EscalonamentoOrm } from '../entities/escalonamento.orm';
import { PiapOrm } from '../entities/piap.orm';

@Injectable()
export class TypeOrmEscalonamentoRepository extends EscalonamentoRepository {
  constructor(private readonly banco: DataSource) {
    super();
  }

  listar(filtros: ListarEscalonamentosInput, limite: number): Promise<EscalonamentoListadoDto[]> {
    const consulta = this.banco.createQueryBuilder(EscalonamentoOrm, 'e')
      .leftJoin(PiapOrm, 'p', 'p.id = e.piapId')
      .leftJoin(EscalonamentoOrm, 'a', 'a.id = e.campoEscalonadoId AND a.id > 0')
      .select('CAST(e.id AS float8)', 'id')
      .addSelect('CAST(COALESCE(e.piapId, 0) AS float8)', 'piap_id')
      .addSelect("COALESCE(e.nivelOrigem, '')", 'nivel_origem')
      .addSelect("COALESCE(e.nivelDestino, '')", 'nivel_destino')
      .addSelect('CAST(e.campoEscalonadoId AS float8)', 'campo_escalonado_id')
      .addSelect(`CASE WHEN a.id IS NOT NULL THEN json_build_object(
        'id', a.id, 'nivel_origem', a.nivelOrigem, 'nivel_destino', a.nivelDestino) END`, 'escalonamento_anterior')
      .addSelect("COALESCE(e.motivo, '')", 'motivo')
      .addSelect("COALESCE(TO_CHAR(e.criadoEm, 'YYYY-MM-DD HH24:MI:SS'), '')", 'criado_em')
      .addSelect(`CASE WHEN p.id IS NOT NULL THEN json_build_object(
        'problema', p.problema, 'status', p.status, 'planta_id', COALESCE(p.plantaId, 0)
      ) END`, 'piap_resumo')
      .orderBy('e.id', 'ASC')
      .limit(limite);

    if (filtros.nivelOrigem) {
      consulta.andWhere('e.nivelOrigem = :origem', { origem: filtros.nivelOrigem });
    }
    if (filtros.nivelDestino) {
      consulta.andWhere('e.nivelDestino = :destino', { destino: filtros.nivelDestino });
    }
    return consulta.getRawMany<EscalonamentoListadoDto>();
  }
}
