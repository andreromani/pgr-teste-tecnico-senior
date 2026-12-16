import { obterTendencia } from '../../../src/domain/tendencia';

describe('Tendência do snapshot', () => {
  it.each([
    [null, 'ESTAVEL'], [{}, 'ESTAVEL'], [{ tendencia: ' ' }, 'ESTAVEL'],
    [{ trend: 'QUEDA' }, 'QUEDA'], [{ tendencia: 'MELHORA', trend: 'QUEDA' }, 'MELHORA'],
  ] as const)('interpreta os metadados %j', (dados, esperado) => {
    expect(obterTendencia(dados, 80, 60)).toBe(esperado);
  });

  it.each([
    [80.5, 'ESTAVEL'], [79.5, 'ESTAVEL'], [81, 'MELHORA'], [79, 'QUEDA'],
  ] as const)('respeita a tolerância ao comparar %s com 80', (valor, esperado) => {
    expect(obterTendencia({ tendencia: 1 }, valor, 80)).toBe(esperado);
  });
});
