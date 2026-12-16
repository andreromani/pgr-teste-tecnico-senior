import type { PiapListadoDto } from '../../../application/dtos/piaps/piap.dto';
import type { ListarPiapsResponseDto } from '../dtos/piaps/listar-piaps-response.dto';

export function mapearPiaps(
  itens: PiapListadoDto[], tempoMs: number, consultasSql: number,
): ListarPiapsResponseDto {
  return { total: itens.length, tempo_ms: tempoMs, consultas_sql: consultasSql, itens };
}
