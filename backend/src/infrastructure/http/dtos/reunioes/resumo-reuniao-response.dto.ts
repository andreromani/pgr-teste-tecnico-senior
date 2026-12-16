import type { ResumoReuniao } from '../../../../application/dtos/reunioes/resumo-reuniao.dto';

export class ResumoReuniaoResponseDto implements ResumoReuniao {
  readonly tempo_ms!: number;
  readonly consultas_sql!: number;
  readonly reuniao!: ResumoReuniao['reuniao'];
  readonly tempo_total_pilares_segundos!: number;
  readonly participantes!: ResumoReuniao['participantes'];
  readonly pilares!: ResumoReuniao['pilares'];
  readonly indicadores!: ResumoReuniao['indicadores'];
  readonly planos_acao!: ResumoReuniao['planos_acao'];
  readonly piaps!: ResumoReuniao['piaps'];
  readonly comentarios!: ResumoReuniao['comentarios'];
}
