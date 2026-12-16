import type { ReuniaoItemResponseDto } from './reuniao-item-response.dto';

export class ListarReunioesResponseDto {
  readonly total!: number;
  readonly tempo_ms!: number;
  readonly consultas_sql!: number;
  readonly itens!: ReuniaoItemResponseDto[];
}
