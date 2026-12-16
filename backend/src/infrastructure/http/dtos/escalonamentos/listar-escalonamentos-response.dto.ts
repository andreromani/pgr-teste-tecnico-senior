import type { EscalonamentoListadoDto } from '../../../../application/dtos/escalonamentos/escalonamento.dto';

export class ListarEscalonamentosResponseDto {
  readonly total!: number;
  readonly tempo_ms!: number;
  readonly consultas_sql!: number;
  readonly itens!: EscalonamentoListadoDto[];
}
