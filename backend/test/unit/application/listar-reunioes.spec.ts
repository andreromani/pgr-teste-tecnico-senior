import { ListarReunioesUseCase } from '../../../src/application/use-cases/reunioes/listar-reunioes.use-case';

describe('Listagem de reuniões', () => {
  it.each([
    ['A', [6, 14]], [' manha ', [6, 14]],
    ['B', [14, 22]], ['tarde', [14, 22]],
    ['C', [22, 6]], ['noite', [22, 6]],
    ['desconhecido', undefined], [undefined, undefined],
  ] as const)('aplica os filtros e limita a página para turno %s', async (turno, faixa) => {
    const listar = jest.fn().mockResolvedValue([]);
    await new ListarReunioesUseCase({ listar }).executar({ plantaId: '2', nivel: 'N4', turno });
    expect(listar).toHaveBeenCalledWith({ plantaId: '2', nivel: 'N4', faixa }, 12);
  });
});
