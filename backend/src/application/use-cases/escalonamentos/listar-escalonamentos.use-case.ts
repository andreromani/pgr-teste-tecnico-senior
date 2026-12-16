import type { EscalonamentoListadoDto, ListarEscalonamentosInput } from '../../dtos/escalonamentos/escalonamento.dto';
import type { EscalonamentoRepository } from '../../repositories/escalonamento.repository';

export class ListarEscalonamentosUseCase {
  constructor(private readonly repositorio: EscalonamentoRepository) {}

  executar(filtros: ListarEscalonamentosInput): Promise<EscalonamentoListadoDto[]> {
    return this.repositorio.listar(filtros, 15);
  }
}
