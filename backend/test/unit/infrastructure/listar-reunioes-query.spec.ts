import { ListarReunioesQueryDto } from '../../../src/infrastructure/http/dtos/reunioes/listar-reunioes-query.dto';
import { criarPipeValidacao } from '../../../src/infrastructure/http/validation/criar-excecao-validacao';

describe('Filtros HTTP de reuniões', () => {
  const pipe = criarPipeValidacao();
  const validar = (entrada: Record<string, string | string[]>) =>
    pipe.transform(entrada, { type: 'query', metatype: ListarReunioesQueryDto });

  it('normaliza filtros e descarta parâmetros desconhecidos', async () => {
    expect(await validar({ plantaId: ' 2 ', nivel: ' n4 ', turno: ' tarde ', extra: 'x' }))
      .toEqual({ plantaId: '2', nivel: 'N4', turno: 'TARDE' });
  });

  it('ignora valores vazios', async () => {
    expect(await validar({ plantaId: '', nivel: ' ', turno: '' })).toEqual({});
  });

  it.each([' abc ', '-1', '1.2', '2e3'])('preserva o ID inválido "%s"', async (plantaId) => {
    await expect(validar({ plantaId, nivel: 'N9' })).rejects.toMatchObject({
      status: 400, response: { erro: 'plantaId inválido', valor_recebido: plantaId },
    });
  });

  it('rejeita níveis repetidos', async () => {
    await expect(validar({ nivel: ['N1', 'N1'] })).rejects.toMatchObject({
      status: 400, response: { erro: 'nivel inválido', valores_aceitos: ['N1', 'N2', 'N3', 'N4', 'N5'] },
    });
  });
});
