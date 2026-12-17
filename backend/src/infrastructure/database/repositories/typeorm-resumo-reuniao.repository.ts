import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type {
  CabecalhoReuniao, ComentarioReuniao, DadosReuniao, MedicaoRegistrada,
  Participante, PiapReuniao, PilarReuniao, PlanoReuniao,
} from '../../../application/dtos/reunioes/resumo-reuniao.dto';
import { ResumoReuniaoRepository } from '../../../application/repositories/resumo-reuniao.repository';
import { ComentarioOrm } from '../entities/comentario.orm';
import { EscalonamentoOrm } from '../entities/escalonamento.orm';
import { IndicadorOrm } from '../entities/indicador.orm';
import { IndicadorValorOrm } from '../entities/indicador-valor.orm';
import { MetaIndicadorOrm } from '../entities/meta-indicador.orm';
import { PessoaOrm } from '../entities/pessoa.orm';
import { PiapOrm } from '../entities/piap.orm';
import { PilarOrm } from '../entities/pilar.orm';
import { PlanoAcaoOrm } from '../entities/plano-acao.orm';
import { PlantaOrm } from '../entities/planta.orm';
import { ReuniaoOrm } from '../entities/reuniao.orm';
import { ReuniaoPilarOrm } from '../entities/reuniao-pilar.orm';
import { ReuniaoUsuarioOrm } from '../entities/reuniao-usuario.orm';

const MAX_BIGINT_POSTGRES = 9_223_372_036_854_775_807n;

type LinhaCabecalho = Omit<CabecalhoReuniao, 'planta'> & {
  planta_nome: string | null;
  planta_codigo: string | null;
};

@Injectable()
export class TypeOrmResumoReuniaoRepository extends ResumoReuniaoRepository {
  constructor(private readonly banco: DataSource) {
    super();
  }

  async obter(id: string): Promise<DadosReuniao | null> {
    if (BigInt(id) > MAX_BIGINT_POSTGRES) return null;

    const reuniao = await this.cabecalho(id);
    if (!reuniao) return null;

    const [participantes, pilares, medicoes, planos, piaps, comentarios] = await Promise.all([
      this.participantes(id), this.pilares(id), this.medicoes(id),
      this.planos(id), this.piaps(id), this.comentarios(id),
    ]);
    return { reuniao, participantes, pilares, medicoes, planos_acao: planos, piaps, comentarios };
  }

  private async cabecalho(id: string): Promise<CabecalhoReuniao | null> {
    const linha = await this.banco.createQueryBuilder(ReuniaoOrm, 'r')
      .leftJoin(PlantaOrm, 'p', 'p.id = r.plantaId')
      .where('r.id = :id', { id })
      .select('CAST(r.id AS float8)', 'id')
      .addSelect('COALESCE(r.plantaId, 0)', 'planta_id')
      .addSelect('p.nome', 'planta_nome')
      .addSelect('p.codigo', 'planta_codigo')
      .addSelect('r.nivel', 'nivel')
      .addSelect("TO_CHAR(r.dataReuniao, 'YYYY-MM-DD')", 'data_reuniao')
      .addSelect("COALESCE(r.diaSemana, '')", 'dia_semana')
      .addSelect("COALESCE(TO_CHAR(r.inicio, 'YYYY-MM-DD HH24:MI:SS'), '')", 'inicio')
      .addSelect("COALESCE(TO_CHAR(r.fim, 'YYYY-MM-DD HH24:MI:SS'), '')", 'fim')
      .addSelect("COALESCE(r.status, '')", 'status')
      .addSelect('COALESCE(r.campoTimerSegundos, 0)', 'campo_timer_segundos')
      .addSelect("COALESCE(r.resumoTexto, '')", 'resumo_texto')
      .getRawOne<LinhaCabecalho>();

    if (!linha) return null;
    const { planta_nome: nome, planta_codigo: codigo, ...dados } = linha;
    return {
      ...dados,
      planta: nome === null || codigo === null ? null : { nome, codigo },
    };
  }

  private participantes(id: string): Promise<Participante[]> {
    return this.banco.createQueryBuilder(ReuniaoUsuarioOrm, 'u')
      .leftJoin(PessoaOrm, 'p', 'p.id = u.pessoaId')
      .where('u.reuniaoId = :id', { id })
      .select('u.pessoaId', 'pessoa_id')
      .addSelect("COALESCE(p.nome, 'Desconhecido')", 'nome')
      .addSelect('p.email', 'email')
      .addSelect('p.cargo', 'cargo')
      .addSelect('COALESCE(u.presente, false)', 'presente')
      .addSelect("COALESCE(u.papel, 'PARTICIPANTE')", 'papel')
      .orderBy('u.pessoaId')
      .getRawMany<Participante>();
  }

  private pilares(id: string): Promise<PilarReuniao[]> {
    return this.banco.createQueryBuilder(ReuniaoPilarOrm, 'rp')
      .leftJoin(PilarOrm, 'p', 'p.id = rp.pilarId')
      .where('rp.reuniaoId = :id', { id })
      .select('rp.pilarId', 'pilar_id')
      .addSelect("COALESCE(p.descricao, 'Pilar')", 'descricao')
      .addSelect('COALESCE(p.ordem, 0)', 'ordem')
      .addSelect('COALESCE(rp.timerSegundos, 0)', 'timer_segundos')
      .addSelect("COALESCE(rp.observacao, '')", 'observacao')
      .orderBy('p.ordem').addOrderBy('rp.pilarId')
      .getRawMany<PilarReuniao>();
  }

  private medicoes(id: string): Promise<MedicaoRegistrada[]> {
    return this.banco.createQueryBuilder(IndicadorValorOrm, 'v')
      .innerJoin(ReuniaoOrm, 'r', 'r.id = v.reuniaoId')
      .leftJoin(IndicadorOrm, 'i', 'i.id = v.indicadorId')
      .leftJoin(MetaIndicadorOrm, 'm',
        'm.plantaId = r.plantaId AND m.indicadorId = v.indicadorId AND m.periodo = v.periodo')
      // Uma linha por medição. O menor ID da meta desempata, como no dashboard.
      .distinctOn(['v.id'])
      .where('v.reuniaoId = :id', { id })
      .select('CAST(v.id AS float8)', 'id')
      .addSelect('COALESCE(v.indicadorId, 0)', 'indicador_id')
      .addSelect("COALESCE(i.nome, 'KPI')", 'nome')
      .addSelect("COALESCE(i.unidade, '%')", 'unidade')
      .addSelect("COALESCE(TO_CHAR(v.periodo, 'YYYY-MM-DD'), '')", 'periodo')
      .addSelect('COALESCE(v.real, 0)', 'real')
      .addSelect('COALESCE(v.acumulado, 0)', 'acumulado')
      .addSelect('v.overrideValor', 'override_valor')
      .addSelect('m.valor', 'meta_periodo')
      .addSelect('COALESCE(i.meta, 0)', 'meta_padrao')
      .addSelect("COALESCE(v.origem, 'SISTEMA')", 'origem')
      .addSelect('COALESCE(i.limiteVerde, 0)', 'limite_verde')
      .addSelect('COALESCE(i.limiteAmarelo, 0)', 'limite_amarelo')
      .addSelect('i.id IS NOT NULL', 'tem_definicao')
      .orderBy('v.id')
      .addOrderBy('m.id')
      .getRawMany<MedicaoRegistrada>();
  }

  private planos(id: string): Promise<PlanoReuniao[]> {
    return this.banco.createQueryBuilder(PlanoAcaoOrm, 'a')
      .leftJoin(PessoaOrm, 'p', 'p.id = a.donoId')
      .leftJoin(ComentarioOrm, 'c', "c.entidadeTipo = 'PLANO' AND c.entidadeId = a.id")
      .where('a.reuniaoId = :id', { id })
      .select('CAST(a.id AS float8)', 'id')
      .addSelect(`CASE WHEN p.id IS NOT NULL THEN json_build_object(
          'id', p.id, 'nome', p.nome, 'cargo', p.cargo
        ) END`, 'dono')
      .addSelect("COALESCE(a.descricao, '')", 'descricao')
      .addSelect("COALESCE(TO_CHAR(a.prazo, 'YYYY-MM-DD'), '')", 'prazo')
      .addSelect("COALESCE(a.status, '')", 'status')
      .addSelect("COALESCE(a.semaforo, '')", 'semaforo')
      .addSelect('COALESCE(a.concluido, false)', 'concluido')
      .addSelect(`COALESCE(json_agg(json_build_object(
          'texto', c.texto, 'criado_em', COALESCE(TO_CHAR(c.criadoEm, 'YYYY-MM-DD HH24:MI:SS'), '')
        ) ORDER BY c.id) FILTER (WHERE c.id IS NOT NULL), '[]')`, 'comentarios')
      .groupBy('a.id').addGroupBy('p.id')
      .orderBy('a.id')
      .getRawMany<PlanoReuniao>();
  }

  private piaps(id: string): Promise<PiapReuniao[]> {
    return this.banco.createQueryBuilder(PiapOrm, 'p')
      .leftJoin(EscalonamentoOrm, 'e', 'e.piapId = p.id')
      .where('p.reuniaoId = :id', { id })
      .select('CAST(p.id AS float8)', 'id')
      .addSelect('COALESCE(p.criadoPor, 0)', 'criado_por_id')
      .addSelect('p.problema', 'problema')
      .addSelect('p.impacto', 'impacto')
      .addSelect('p.acaoImediata', 'acao_imediata')
      .addSelect('COALESCE(p.top3, false)', 'top3')
      .addSelect('COALESCE(p.goAndSee, false)', 'go_and_see')
      .addSelect('COALESCE(p.suporteSolicitado, false)', 'suporte_solicitado')
      .addSelect('p.status', 'status')
      .addSelect("COALESCE(TO_CHAR(p.criadoEm, 'YYYY-MM-DD HH24:MI:SS'), '')", 'criado_em')
      .addSelect(`COALESCE(json_agg(json_build_object(
          'id', e.id, 'nivel_origem', COALESCE(e.nivelOrigem, ''),
          'nivel_destino', COALESCE(e.nivelDestino, ''),
          'campo_escalonado_id', e.campoEscalonadoId, 'motivo', COALESCE(e.motivo, '')
        ) ORDER BY e.id) FILTER (WHERE e.id IS NOT NULL), '[]')`, 'escalonamentos')
      .groupBy('p.id').orderBy('p.id')
      .getRawMany<PiapReuniao>();
  }

  private comentarios(id: string): Promise<ComentarioReuniao[]> {
    return this.banco.createQueryBuilder(ComentarioOrm, 'c')
      .leftJoin(PessoaOrm, 'p', 'p.id = c.pessoaId')
      .where("c.entidadeTipo = 'REUNIAO' AND c.entidadeId = :id", { id })
      .select('CAST(c.id AS float8)', 'id')
      .addSelect("COALESCE(p.nome, 'N/A')", 'autor')
      .addSelect('c.texto', 'texto')
      .addSelect("COALESCE(TO_CHAR(c.criadoEm, 'YYYY-MM-DD HH24:MI:SS'), '')", 'criado_em')
      .orderBy('c.id')
      .getRawMany<ComentarioReuniao>();
  }
}
