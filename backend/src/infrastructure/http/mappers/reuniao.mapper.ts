import type { ReuniaoListada } from '../../../application/dtos/reunioes/reuniao-listada.dto';
import type { ListarReunioesResponseDto } from '../dtos/reunioes/listar-reunioes-response.dto';
import type { ReuniaoItemResponseDto } from '../dtos/reunioes/reuniao-item-response.dto';

function mapearItem(r: ReuniaoListada): ReuniaoItemResponseDto {
  return {
    id: r.id,
    planta_id: r.planta_id,
    planta_nome: r.planta_nome,
    nivel: r.nivel,
    data_reuniao: r.data_reuniao,
    dia_semana: r.dia_semana,
    inicio: r.inicio,
    fim: r.fim,
    status: r.status,
    campo_timer_segundos: r.campo_timer_segundos,
    resumo_texto: r.resumo_texto,
    total_participantes: r.total_participantes,
    total_presentes: r.total_presentes,
    total_piaps: r.total_piaps,
    total_planos_abertos: r.total_planos_abertos,
  };
}

export function mapearListagem(
  reunioes: ReuniaoListada[],
  tempoMs: number,
  consultasSql: number,
): ListarReunioesResponseDto {
  return {
    total: reunioes.length,
    tempo_ms: tempoMs,
    consultas_sql: consultasSql,
    itens: reunioes.map(mapearItem),
  };
}
