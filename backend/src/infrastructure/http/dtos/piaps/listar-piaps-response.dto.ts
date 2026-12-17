import { ApiProperty } from '@nestjs/swagger';

export class AutorPiapResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ type: String, example: 'Ana', nullable: true })
  readonly nome!: string | null;

  @ApiProperty({ type: String, example: 'Analista', nullable: true })
  readonly cargo!: string | null;
}

export class EscalonamentoPiapResponseDto {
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

  @ApiProperty({ example: '2026-02-13 15:00:00' })
  readonly criado_em!: string;
}

export class ComentarioPiapResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ example: 'Bruno' })
  readonly autor!: string;

  @ApiProperty({ type: String, example: 'Acompanhamento registrado', nullable: true })
  readonly texto!: string | null;

  @ApiProperty({ example: '2026-02-13 15:00:00' })
  readonly criado_em!: string;
}

export class PiapItemResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly planta_id!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly reuniao_id!: number;

  @ApiProperty({ type: AutorPiapResponseDto, nullable: true })
  readonly criado_por!: AutorPiapResponseDto | null;

  @ApiProperty({ example: 'Atraso na linha' })
  readonly problema!: string;

  @ApiProperty({ example: 'Perda de ritmo' })
  readonly impacto!: string;

  @ApiProperty({ example: 'Ajuste de velocidade' })
  readonly acao_imediata!: string;

  @ApiProperty({ example: true })
  readonly top3!: boolean;

  @ApiProperty({ example: true })
  readonly go_and_see!: boolean;

  @ApiProperty({ example: true })
  readonly suporte_solicitado!: boolean;

  @ApiProperty({ example: 'ABERTO' })
  readonly status!: string;

  @ApiProperty({ example: '2026-02-13 15:00:00' })
  readonly criado_em!: string;

  @ApiProperty({ type: [EscalonamentoPiapResponseDto] })
  readonly escalonamentos!: EscalonamentoPiapResponseDto[];

  @ApiProperty({ type: [ComentarioPiapResponseDto], maxItems: 5 })
  readonly comentarios!: ComentarioPiapResponseDto[];
}

export class ListarPiapsResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly total!: number;

  @ApiProperty({ type: 'integer', example: 42 })
  readonly tempo_ms!: number;

  @ApiProperty({ type: 'integer', example: 3 })
  readonly consultas_sql!: number;

  @ApiProperty({ type: [PiapItemResponseDto], maxItems: 12 })
  readonly itens!: PiapItemResponseDto[];
}
