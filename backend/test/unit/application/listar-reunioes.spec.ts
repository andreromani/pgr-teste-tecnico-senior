import { ListarReunioesUseCase } from '../../../src/application/use-cases/reunioes/listar-reunioes.use-case';
import { faixaDoTurno } from '../../../src/domain/turno';

jest.mock('../../../src/domain/turno');

describe('ListarReunioesUseCase', () => {
  it('repassa os filtros com a faixa calculada e limita a página a 12', async () => {
    jest.mocked(faixaDoTurno).mockReturnValueOnce([14, 22]);
    const listar = jest.fn().mockResolvedValue([]);
    const resultado = await new ListarReunioesUseCase({ listar })
      .executar({ plantaId: '2', nivel: 'N4', turno: 'B' });
    expect(faixaDoTurno).toHaveBeenCalledWith('B');
    expect(listar).toHaveBeenCalledWith({ plantaId: '2', nivel: 'N4', faixa: [14, 22] }, 12);
    expect(resultado).toEqual([]);
  });

  it('propaga falha do repositório sem devolver uma lista vazia', async () => {
    const erro = new Error('consulta indisponível');
    const listar = jest.fn().mockRejectedValue(erro);
    await expect(new ListarReunioesUseCase({ listar }).executar({})).rejects.toBe(erro);
  });
});
