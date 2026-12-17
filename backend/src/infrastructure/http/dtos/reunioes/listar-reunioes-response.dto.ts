import { ApiProperty } from '@nestjs/swagger';
import { ReuniaoItemResponseDto } from './reuniao-item-response.dto';

export class ListarReunioesResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly total!: number;

  @ApiProperty({ type: 'integer', example: 42 })
  readonly tempo_ms!: number;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly consultas_sql!: number;

  @ApiProperty({ type: [ReuniaoItemResponseDto], maxItems: 12 })
  readonly itens!: ReuniaoItemResponseDto[];
}
