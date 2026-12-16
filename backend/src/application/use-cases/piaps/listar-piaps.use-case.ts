import type { ListarPiapsInput, PiapListadoDto, PorPiap } from '../../dtos/piaps/piap.dto';
import type { PiapRepository } from '../../repositories/piap.repository';

function agrupar<T>(linhas: PorPiap<T>[]): Map<number, Omit<PorPiap<T>, 'piap_id'>[]> {
  const grupos = new Map<number, Omit<PorPiap<T>, 'piap_id'>[]>();
  for (const { piap_id, ...item } of linhas) {
    const grupo = grupos.get(piap_id) ?? [];
    grupo.push(item);
    grupos.set(piap_id, grupo);
  }
  return grupos;
}

export class ListarPiapsUseCase {
  constructor(private readonly repositorio: PiapRepository) {}

  async executar(filtros: ListarPiapsInput): Promise<PiapListadoDto[]> {
    const piaps = await this.repositorio.listar(filtros);
    if (!piaps.length) return [];

    const ids = piaps.map(({ id }) => id);
    const [escalonamentos, comentarios] = await Promise.all([
      this.repositorio.listarEscalonamentos(ids).then(agrupar),
      this.repositorio.listarComentarios(ids).then(agrupar),
    ]);

    return piaps.map((piap) => ({
      ...piap,
      escalonamentos: escalonamentos.get(piap.id) ?? [],
      comentarios: comentarios.get(piap.id) ?? [],
    }));
  }
}
