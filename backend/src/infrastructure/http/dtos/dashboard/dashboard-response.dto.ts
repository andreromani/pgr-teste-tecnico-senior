import { ApiProperty } from '@nestjs/swagger';
import type { Semaforo } from '../../../../domain/indicadores';

export class PlantaDashboardResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ example: 'Unidade Industrial Beta' })
  readonly nome!: string;

  @ApiProperty({ example: 'PL-02' })
  readonly codigo!: string;
}

export class KpiResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly medicao_id!: number;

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

  @ApiProperty()
  readonly origem!: string;

  @ApiProperty({ enum: ['VERDE', 'AMARELO', 'VERMELHO'] })
  readonly semaforo!: Semaforo;

  @ApiProperty({ example: 3.5 })
  readonly meta!: number;

  @ApiProperty()
  readonly tipo_periodo!: string;
}

export class SnapshotResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly planta_id!: number;

  @ApiProperty({ example: '2026-02-13' })
  readonly periodo!: string;

  @ApiProperty({ example: 3.5 })
  readonly delay!: number;

  @ApiProperty({ example: 3.5 })
  readonly speed_loss!: number;

  @ApiProperty({ example: 3.5 })
  readonly waste!: number;

  @ApiProperty({ example: 3.5 })
  readonly oee!: number;

  @ApiProperty({ example: true })
  readonly recalculado!: boolean;

  @ApiProperty()
  readonly tendencia!: string;

  @ApiProperty({
    type: [KpiResponseDto],
    maxItems: 8,
    description: 'Até oito medições da planta e data do snapshot, em ordem de ID. A primeira de cada indicador disponível tem prioridade. Indicadores sem medição ficam fora da lista.',
  })
  readonly kpis!: KpiResponseDto[];
}

export class DashboardResponseDto {
  @ApiProperty({ type: PlantaDashboardResponseDto })
  readonly planta!: PlantaDashboardResponseDto;

  @ApiProperty({ type: 'integer', example: 42 })
  readonly tempo_ms!: number;

  @ApiProperty({ type: 'integer', example: 3 })
  readonly consultas_sql!: number;

  @ApiProperty({ type: [SnapshotResponseDto], maxItems: 30 })
  readonly snapshots!: SnapshotResponseDto[];
}
