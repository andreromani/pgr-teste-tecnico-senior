import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type {
  ComentarioPiapDto, EscalonamentoPiapDto, ListarPiapsInput, PiapDto, PorPiap,
} from '../../../application/dtos/piaps/piap.dto';
import { PiapRepository } from '../../../application/repositories/piap.repository';
import { ComentarioOrm } from '../entities/comentario.orm';
import { EscalonamentoOrm } from '../entities/escalonamento.orm';
import { PessoaOrm } from '../entities/pessoa.orm';
import { PiapOrm } from '../entities/piap.orm';

@Injectable()
export class TypeOrmPiapRepository extends PiapRepository {
  constructor(private readonly banco: DataSource) {
    super();
  }

  listar(filtros: ListarPiapsInput): Promise<PiapDto[]> {
    const consulta = this.banco.createQueryBuilder(PiapOrm, 'p')
      .leftJoin(PessoaOrm, 'a', 'a.id = p.criadoPor')
      .select('CAST(p.id AS float8)', 'id')
      .addSelect('COALESCE(p.plantaId, 0)', 'planta_id')
      .addSelect('CAST(COALESCE(p.reuniaoId, 0) AS float8)', 'reuniao_id')
      .addSelect(`CASE WHEN a.id IS NOT NULL THEN json_build_object(
        'id', a.id, 'nome', a.nome, 'cargo', a.cargo
      ) END`, 'criado_por')
      .addSelect("COALESCE(p.problema, '')", 'problema')
      .addSelect("COALESCE(p.impacto, '')", 'impacto')
      .addSelect("COALESCE(p.acaoImediata, '')", 'acao_imediata')
      .addSelect('COALESCE(p.top3, false)', 'top3')
      .addSelect('COALESCE(p.goAndSee, false)', 'go_and_see')
      .addSelect('COALESCE(p.suporteSolicitado, false)', 'suporte_solicitado')
      .addSelect("COALESCE(p.status, '')", 'status')
      .addSelect("COALESCE(TO_CHAR(p.criadoEm, 'YYYY-MM-DD HH24:MI:SS'), '')", 'criado_em')
      .orderBy('p.id', 'ASC')
      .limit(12);

    if (filtros.status) consulta.andWhere('UPPER(p.status) = :status', { status: filtros.status });
    if (filtros.top3 !== undefined) consulta.andWhere('p.top3 = :top3', { top3: filtros.top3 });
    return consulta.getRawMany<PiapDto>();
  }

  listarEscalonamentos(ids: number[]): Promise<PorPiap<EscalonamentoPiapDto>[]> {
    return this.banco.createQueryBuilder(EscalonamentoOrm, 'e')
      .select('CAST(e.piapId AS float8)', 'piap_id')
      .addSelect('CAST(e.id AS float8)', 'id')
      .addSelect("COALESCE(e.nivelOrigem, 'N1')", 'nivel_origem')
      .addSelect("COALESCE(e.nivelDestino, 'N2')", 'nivel_destino')
      .addSelect('CAST(e.campoEscalonadoId AS float8)', 'campo_escalonado_id')
      .addSelect("COALESCE(e.motivo, '')", 'motivo')
      .addSelect("COALESCE(TO_CHAR(e.criadoEm, 'YYYY-MM-DD HH24:MI:SS'), '')", 'criado_em')
      .where('e.piapId IN (:...ids)', { ids })
      .orderBy('e.id', 'ASC')
      .getRawMany<PorPiap<EscalonamentoPiapDto>>();
  }

  listarComentarios(ids: number[]): Promise<PorPiap<ComentarioPiapDto>[]> {
    const classificados = this.banco.createQueryBuilder(ComentarioOrm, 'c')
      .leftJoin(PessoaOrm, 'a', 'a.id = c.pessoaId')
      .select('CAST(c.entidadeId AS float8)', 'piap_id')
      .addSelect('CAST(c.id AS float8)', 'id')
      .addSelect("COALESCE(a.nome, 'N/A')", 'autor')
      .addSelect('c.texto', 'texto')
      .addSelect("COALESCE(TO_CHAR(c.criadoEm, 'YYYY-MM-DD HH24:MI:SS'), '')", 'criado_em')
      .addSelect('ROW_NUMBER() OVER (PARTITION BY c.entidadeId ORDER BY c.criadoEm DESC, c.id ASC)', 'posicao')
      .where("c.entidadeTipo = 'PIAP'")
      .andWhere('c.entidadeId IN (:...ids)', { ids });

    return this.banco.createQueryBuilder()
      .addCommonTableExpression(classificados, 'classificados')
      .from('classificados', 'r')
      .select('r.piap_id', 'piap_id')
      .addSelect('r.id', 'id')
      .addSelect('r.autor', 'autor')
      .addSelect('r.texto', 'texto')
      .addSelect('r.criado_em', 'criado_em')
      .where('r.posicao <= 5')
      .orderBy('r.piap_id')
      .addOrderBy('r.posicao')
      .getRawMany<PorPiap<ComentarioPiapDto>>();
  }
}
