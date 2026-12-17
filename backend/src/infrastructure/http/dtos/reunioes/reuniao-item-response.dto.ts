import { ApiProperty } from '@nestjs/swagger';

export class ReuniaoItemResponseDto {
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

  @ApiProperty({ example: 'Unidade Industrial Beta' })
  readonly planta_nome!: string;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly total_participantes!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly total_presentes!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly total_piaps!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly total_planos_abertos!: number;
}
