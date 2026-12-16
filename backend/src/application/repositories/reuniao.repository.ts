import type { ReuniaoListada } from '../dtos/reunioes/reuniao-listada.dto';
import type { FiltrosReuniao } from '../interfaces/filtros-reuniao.interface';

export abstract class ReuniaoRepository {
  abstract listar(filtros: FiltrosReuniao, limite: number): Promise<ReuniaoListada[]>;
}
