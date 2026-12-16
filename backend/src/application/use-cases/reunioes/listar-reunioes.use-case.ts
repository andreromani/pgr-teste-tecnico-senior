import { faixaDoTurno } from '../../../domain/turno';
import type { ListarReunioesInput } from '../../dtos/reunioes/listar-reunioes.input';
import type { ReuniaoListada } from '../../dtos/reunioes/reuniao-listada.dto';
import type { ReuniaoRepository } from '../../repositories/reuniao.repository';

export class ListarReunioesUseCase {
  constructor(private readonly repositorio: ReuniaoRepository) {}

  executar({ plantaId, nivel, turno }: ListarReunioesInput): Promise<ReuniaoListada[]> {
    return this.repositorio.listar({ plantaId, nivel, faixa: faixaDoTurno(turno) }, 12);
  }
}
