import { ApiProperty } from '@nestjs/swagger';

export class HealthErroResponseDto {
  @ApiProperty({ example: 'erro' })
  readonly status!: 'erro';

  @ApiProperty({ example: 'cr-digital-legado' })
  readonly servico!: 'cr-digital-legado';

  @ApiProperty({ example: 'offline' })
  readonly banco!: 'offline';

  @ApiProperty({ example: 'Falha ao verificar banco' })
  readonly detalhe!: string;
}
