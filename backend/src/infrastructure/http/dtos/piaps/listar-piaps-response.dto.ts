import type { PiapListadoDto } from '../../../../application/dtos/piaps/piap.dto';

export class ListarPiapsResponseDto {
  readonly total!: number;
  readonly tempo_ms!: number;
  readonly consultas_sql!: number;
  readonly itens!: PiapListadoDto[];
}
