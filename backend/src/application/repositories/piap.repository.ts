import type {
  ComentarioPiapDto, EscalonamentoPiapDto, ListarPiapsInput, PiapDto, PorPiap,
} from '../dtos/piaps/piap.dto';

export abstract class PiapRepository {
  abstract listar(filtros: ListarPiapsInput): Promise<PiapDto[]>;
  abstract listarEscalonamentos(ids: number[]): Promise<PorPiap<EscalonamentoPiapDto>[]>;
  abstract listarComentarios(ids: number[]): Promise<PorPiap<ComentarioPiapDto>[]>;
}
