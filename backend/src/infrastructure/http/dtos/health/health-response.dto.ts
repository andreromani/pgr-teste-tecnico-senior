import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ example: 'ok' })
  readonly status!: 'ok';

  @ApiProperty({ example: 'cr-digital-legado' })
  readonly servico!: 'cr-digital-legado';

  @ApiProperty({ example: 'postgres' })
  readonly banco!: 'postgres';

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  readonly ultimaRequisicaoEm!: string | null;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly consultasAcumuladas!: number;
}
