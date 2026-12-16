import { ListarPiapsUseCase } from '../../../src/application/use-cases/piaps/listar-piaps.use-case';

describe('ListarPiapsUseCase', () => {
  const repositorio = {
    listar: jest.fn(), listarEscalonamentos: jest.fn(), listarComentarios: jest.fn(),
  };
  const caso = new ListarPiapsUseCase(repositorio);
  beforeEach(() => { jest.resetAllMocks(); });

  it('evita consultas adicionais quando a lista está vazia', async () => {
    repositorio.listar.mockResolvedValue([]);
    expect(await caso.executar({ top3: false })).toEqual([]);
    expect(repositorio.listar).toHaveBeenCalledWith({ top3: false });
    expect(repositorio.listarEscalonamentos).not.toHaveBeenCalled();
    expect(repositorio.listarComentarios).not.toHaveBeenCalled();
  });

  it('separa as coleções por PIAP e remove a chave de agrupamento', async () => {
    repositorio.listar.mockResolvedValue([{ id: 1 }, { id: 2 }]);
    repositorio.listarEscalonamentos.mockResolvedValue([{ id: 7, piap_id: 2 }]);
    repositorio.listarComentarios.mockResolvedValue([{ id: 5, piap_id: 1 }, { id: 3, piap_id: 1 }]);
    expect(await caso.executar({})).toEqual([
      { id: 1, escalonamentos: [], comentarios: [{ id: 5 }, { id: 3 }] },
      { id: 2, escalonamentos: [{ id: 7 }], comentarios: [] },
    ]);
    expect(repositorio.listarComentarios).toHaveBeenCalledWith([1, 2]);
    expect(repositorio.listarEscalonamentos).toHaveBeenCalledWith([1, 2]);
  });
});
