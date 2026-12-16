import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { ListarEscalonamentosQueryDto } from '../../../src/infrastructure/http/dtos/escalonamentos/listar-escalonamentos-query.dto';

describe('ListarEscalonamentosQueryDto', () => {
  it('normaliza espaços e caixa e ignora filtros em branco', () => {
    const dto = plainToInstance(ListarEscalonamentosQueryDto, { nivelOrigem: ' n5 ', nivelDestino: ' ' });
    expect(dto.nivelOrigem).toBe('N5');
    expect(dto.nivelDestino).toBeUndefined();
    expect(validateSync(dto)).toEqual([]);
  });

  it.each(['N6', 'N0', '1', 'N10', 'N1,N2'])('rejeita %s nos dois níveis', (nivel) => {
    const dto = plainToInstance(ListarEscalonamentosQueryDto, { nivelOrigem: nivel, nivelDestino: nivel });
    expect(validateSync(dto).map(erro => erro.property)).toEqual(['nivelOrigem', 'nivelDestino']);
  });
});
