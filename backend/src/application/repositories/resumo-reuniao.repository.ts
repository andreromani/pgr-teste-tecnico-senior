import type { DadosReuniao } from '../dtos/reunioes/resumo-reuniao.dto';

export abstract class ResumoReuniaoRepository {
  abstract obter(id: string): Promise<DadosReuniao | null>;
}
