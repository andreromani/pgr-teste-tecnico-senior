import type { EscalonamentoListadoDto } from '../../../application/dtos/escalonamentos/escalonamento.dto';
import type { ListarEscalonamentosResponseDto } from '../dtos/escalonamentos/listar-escalonamentos-response.dto';

export function mapearEscalonamentos(
  itens: EscalonamentoListadoDto[], tempoMs: number, consultasSql: number,
): ListarEscalonamentosResponseDto {
  return { total: itens.length, tempo_ms: tempoMs, consultas_sql: consultasSql, itens };
}
