import { ListarEscalonamentosUseCase } from '../../../src/application/use-cases/escalonamentos/listar-escalonamentos.use-case';

it('encaminha ambos os filtros e limita a listagem a 15 eventos', async () => {
  const listar = jest.fn().mockResolvedValue([{ id: 1 }]);
  const caso = new ListarEscalonamentosUseCase({ listar });
  const filtros = { nivelOrigem: 'N2', nivelDestino: 'N3' };
  expect(await caso.executar(filtros)).toEqual([{ id: 1 }]);
  expect(listar).toHaveBeenCalledWith(filtros, 15);
});
