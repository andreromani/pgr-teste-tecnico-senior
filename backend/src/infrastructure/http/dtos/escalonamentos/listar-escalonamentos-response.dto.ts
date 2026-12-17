import { ApiProperty } from '@nestjs/swagger';

export class EscalonamentoAnteriorResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ type: String, nullable: true })
  readonly nivel_origem!: string | null;

  @ApiProperty({ type: String, nullable: true })
  readonly nivel_destino!: string | null;
}

export class PiapResumoResponseDto {
  @ApiProperty({ type: String, example: 'Atraso na linha', nullable: true })
  readonly problema!: string | null;

  @ApiProperty({ type: String, example: 'ABERTO', nullable: true })
  readonly status!: string | null;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly planta_id!: number;
}

export class EscalonamentoItemResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ example: 'N1' })
  readonly nivel_origem!: string;

  @ApiProperty({ example: 'N2' })
  readonly nivel_destino!: string;

  @ApiProperty({ type: 'integer', example: 1, nullable: true })
  readonly campo_escalonado_id!: number | null;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly piap_id!: number;

  @ApiProperty({ type: EscalonamentoAnteriorResponseDto, nullable: true })
  readonly escalonamento_anterior!: EscalonamentoAnteriorResponseDto | null;

  @ApiProperty({ example: 'Solicitação de apoio' })
  readonly motivo!: string;

  @ApiProperty({ example: '2026-02-13 15:00:00' })
  readonly criado_em!: string;

  @ApiProperty({ type: PiapResumoResponseDto, nullable: true })
  readonly piap_resumo!: PiapResumoResponseDto | null;
}

export class ListarEscalonamentosResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly total!: number;

  @ApiProperty({ type: 'integer', example: 42 })
  readonly tempo_ms!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly consultas_sql!: number;

  @ApiProperty({ type: [EscalonamentoItemResponseDto], maxItems: 15 })
  readonly itens!: EscalonamentoItemResponseDto[];
}
