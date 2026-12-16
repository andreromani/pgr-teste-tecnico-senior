import type { ResumoReuniao } from '../../../application/dtos/reunioes/resumo-reuniao.dto';
import type { ResumoReuniaoResponseDto } from '../dtos/reunioes/resumo-reuniao-response.dto';

export function mapearResumo(
  dados: ResumoReuniao,
  tempoMs: number,
  consultasSql: number,
): ResumoReuniaoResponseDto {
  // A ordem dos campos do legado independe da ordem das colunas do TypeORM.
  const r = dados.reuniao;
  return {
    tempo_ms: tempoMs,
    consultas_sql: consultasSql,
    reuniao: {
      id: r.id,
      planta_id: r.planta_id,
      planta: r.planta,
      nivel: r.nivel,
      data_reuniao: r.data_reuniao,
      dia_semana: r.dia_semana,
      inicio: r.inicio,
      fim: r.fim,
      status: r.status,
      campo_timer_segundos: r.campo_timer_segundos,
      resumo_texto: r.resumo_texto,
    },
    tempo_total_pilares_segundos: dados.tempo_total_pilares_segundos,
    participantes: dados.participantes.map(({ pessoa_id, nome, email, cargo, presente, papel }) =>
      ({ pessoa_id, nome, email, cargo, presente, papel })),
    pilares: dados.pilares,
    indicadores: dados.indicadores,
    planos_acao: dados.planos_acao,
    piaps: dados.piaps.map(p => ({
      id: p.id,
      criado_por_id: p.criado_por_id,
      problema: p.problema,
      impacto: p.impacto,
      acao_imediata: p.acao_imediata,
      top3: p.top3,
      go_and_see: p.go_and_see,
      suporte_solicitado: p.suporte_solicitado,
      status: p.status,
      criado_em: p.criado_em,
      escalonamentos: p.escalonamentos,
    })),
    comentarios: dados.comentarios.map(({ id, autor, texto, criado_em }) =>
      ({ id, autor, texto, criado_em })),
  };
}
