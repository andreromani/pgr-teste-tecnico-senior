import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { ListarPiapsQueryDto } from '../../../src/infrastructure/http/dtos/piaps/listar-piaps-query.dto';

describe('ListarPiapsQueryDto', () => {
  it.each([
    [' SIM ', true], ['true', true], ['1', true], ['nao', false], ['0', false],
    ['False', false], ['outro', undefined], [['sim', 'nao'], undefined],
  ] as const)('converte top3 %s', (top3, esperado) => {
    const dto = plainToInstance(ListarPiapsQueryDto, { top3, status: ' em_analise ' });
    expect(dto.top3).toBe(esperado);
    expect(dto.status).toBe('EM_ANALISE');
    expect(validateSync(dto)).toEqual([]);
  });
});
