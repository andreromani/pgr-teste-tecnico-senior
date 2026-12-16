import type { EscalonamentoListadoDto, ListarEscalonamentosInput } from '../dtos/escalonamentos/escalonamento.dto';

export abstract class EscalonamentoRepository {
  abstract listar(filtros: ListarEscalonamentosInput, limite: number): Promise<EscalonamentoListadoDto[]>;
}
