import { faixaDoTurno } from '../../../src/domain/turno';

describe('Faixa de horário do turno', () => {
  it.each([
    ['A', [6, 14]], [' manha ', [6, 14]],
    ['B', [14, 22]], ['tarde', [14, 22]],
    ['C', [22, 6]], ['noite', [22, 6]],
    ['desconhecido', undefined], [undefined, undefined],
  ] as const)('interpreta %s', (turno, esperado) => {
    expect(faixaDoTurno(turno)).toEqual(esperado);
  });
});
