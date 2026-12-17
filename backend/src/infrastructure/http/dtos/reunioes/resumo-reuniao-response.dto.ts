import { ApiProperty } from '@nestjs/swagger';
import type { Semaforo } from '../../../../domain/indicadores';
import type { ResumoReuniao } from '../../../../application/dtos/reunioes/resumo-reuniao.dto';

export class PlantaReuniaoResponseDto {
  @ApiProperty({ example: 'Unidade Industrial Beta' })
  readonly nome!: string;

  @ApiProperty({ example: 'PL-02' })
  readonly codigo!: string;
}

export class CabecalhoReuniaoResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly planta_id!: number;

  @ApiProperty({ example: 'N4' })
  readonly nivel!: string;

  @ApiProperty({ example: '2026-02-13' })
  readonly data_reuniao!: string;

  @ApiProperty({ example: 'sexta-feira' })
  readonly dia_semana!: string;

  @ApiProperty({ example: '2026-02-13 15:00:00' })
  readonly inicio!: string;

  @ApiProperty({ example: '2026-02-13 15:00:00' })
  readonly fim!: string;

  @ApiProperty({ example: 'ABERTO' })
  readonly status!: string;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly campo_timer_segundos!: number;

  @ApiProperty({ example: 'Revisão dos indicadores' })
  readonly resumo_texto!: string;

  @ApiProperty({ type: PlantaReuniaoResponseDto, nullable: true })
  readonly planta!: PlantaReuniaoResponseDto | null;
}

export class ParticipanteResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly pessoa_id!: number;

  @ApiProperty({ example: 'Ana' })
  readonly nome!: string;

  @ApiProperty({ type: String, example: 'ana@example.com', nullable: true })
  readonly email!: string | null;

  @ApiProperty({ type: String, example: 'Analista', nullable: true })
  readonly cargo!: string | null;

  @ApiProperty({ example: true })
  readonly presente!: boolean;

  @ApiProperty({ example: 'Participante' })
  readonly papel!: string;
}

export class PilarResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly pilar_id!: number;

  @ApiProperty({ example: 'Verificar equipamento' })
  readonly descricao!: string;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly ordem!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly timer_segundos!: number;

  @ApiProperty({ example: 'Sem pendências' })
  readonly observacao!: string;
}

export class IndicadorResumoResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly indicador_id!: number;

  @ApiProperty({ example: 'OEE' })
  readonly nome!: string;

  @ApiProperty({ example: '%' })
  readonly unidade!: string;

  @ApiProperty({ example: 3.5 })
  readonly real!: number;

  @ApiProperty({ example: 3.5 })
  readonly acumulado!: number;

  @ApiProperty({ type: Number, example: 3.5, nullable: true })
  readonly override_valor!: number | null;

  @ApiProperty({ example: 3.5 })
  readonly valor_efetivo!: number;

  @ApiProperty({ example: 85, description: 'Meta do período ou meta padrão. Campo ausente no resumo legado.' })
  readonly meta!: number;

  @ApiProperty()
  readonly origem!: string;

  @ApiProperty({ enum: ['VERDE', 'AMARELO', 'VERMELHO'] })
  readonly semaforo!: Semaforo;

  @ApiProperty({ example: '2026-02-13' })
  readonly periodo!: string;
}

export class DonoPlanoResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ example: 'Ana' })
  readonly nome!: string;

  @ApiProperty({ type: String, example: 'Analista', nullable: true })
  readonly cargo!: string | null;
}

export class ComentarioPlanoResponseDto {
  @ApiProperty({ type: String, example: 'Acompanhamento registrado', nullable: true })
  readonly texto!: string | null;

  @ApiProperty({ example: '2026-02-13 15:00:00' })
  readonly criado_em!: string;
}

export class PlanoAcaoResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ type: DonoPlanoResponseDto, nullable: true })
  readonly dono!: DonoPlanoResponseDto | null;

  @ApiProperty({ example: 'Verificar equipamento' })
  readonly descricao!: string;

  @ApiProperty({ example: '2026-02-13' })
  readonly prazo!: string;

  @ApiProperty({ example: 'ABERTO' })
  readonly status!: string;

  @ApiProperty()
  readonly semaforo!: string;

  @ApiProperty({ example: true })
  readonly concluido!: boolean;

  @ApiProperty({ type: [ComentarioPlanoResponseDto] })
  readonly comentarios!: ComentarioPlanoResponseDto[];
}

export class EscalonamentoReuniaoResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ example: 'N1' })
  readonly nivel_origem!: string;

  @ApiProperty({ example: 'N2' })
  readonly nivel_destino!: string;

  @ApiProperty({ type: 'integer', example: 1, nullable: true })
  readonly campo_escalonado_id!: number | null;

  @ApiProperty({ example: 'Solicitação de apoio' })
  readonly motivo!: string;
}

export class PiapReuniaoResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly criado_por_id!: number;

  @ApiProperty({ type: String, example: 'Atraso na linha', nullable: true })
  readonly problema!: string | null;

  @ApiProperty({ type: String, example: 'Perda de ritmo', nullable: true })
  readonly impacto!: string | null;

  @ApiProperty({ type: String, example: 'Ajuste de velocidade', nullable: true })
  readonly acao_imediata!: string | null;

  @ApiProperty({ example: true })
  readonly top3!: boolean;

  @ApiProperty({ example: true })
  readonly go_and_see!: boolean;

  @ApiProperty({ example: true })
  readonly suporte_solicitado!: boolean;

  @ApiProperty({ type: String, example: 'ABERTO', nullable: true })
  readonly status!: string | null;

  @ApiProperty({ example: '2026-02-13 15:00:00' })
  readonly criado_em!: string;

  @ApiProperty({ type: [EscalonamentoReuniaoResponseDto] })
  readonly escalonamentos!: EscalonamentoReuniaoResponseDto[];
}

export class ComentarioReuniaoResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ example: 'Bruno' })
  readonly autor!: string;

  @ApiProperty({ type: String, example: 'Acompanhamento registrado', nullable: true })
  readonly texto!: string | null;

  @ApiProperty({ example: '2026-02-13 15:00:00' })
  readonly criado_em!: string;
}

export class ResumoReuniaoResponseDto implements ResumoReuniao {
  @ApiProperty({ type: 'integer', example: 42 })
  readonly tempo_ms!: number;

  @ApiProperty({ type: 'integer', example: 7 })
  readonly consultas_sql!: number;

  @ApiProperty({ type: CabecalhoReuniaoResponseDto })
  readonly reuniao!: CabecalhoReuniaoResponseDto;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly tempo_total_pilares_segundos!: number;

  @ApiProperty({ type: [ParticipanteResponseDto] })
  readonly participantes!: ParticipanteResponseDto[];

  @ApiProperty({ type: [PilarResponseDto] })
  readonly pilares!: PilarResponseDto[];

  @ApiProperty({ type: [IndicadorResumoResponseDto] })
  readonly indicadores!: IndicadorResumoResponseDto[];

  @ApiProperty({ type: [PlanoAcaoResponseDto] })
  readonly planos_acao!: PlanoAcaoResponseDto[];

  @ApiProperty({ type: [PiapReuniaoResponseDto] })
  readonly piaps!: PiapReuniaoResponseDto[];

  @ApiProperty({ type: [ComentarioReuniaoResponseDto] })
  readonly comentarios!: ComentarioReuniaoResponseDto[];
}
