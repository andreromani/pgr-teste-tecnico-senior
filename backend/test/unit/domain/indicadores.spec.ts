import { classificarIndicador, converterNumeroLegado } from '../../../src/domain/indicadores';

describe('Indicadores industriais', () => {
  it.each([
    [null, null], ['', null], ['   ', null], ['inválido', null], ['1e999', null],
    ['0', 0], [' 4.49 ', 4.49], ['1,200.5', 1200.5], ['2,5', 25],
  ] as const)('interpreta override %s como no legado', (texto, esperado) => {
    expect(converterNumeroLegado(texto)).toBe(esperado);
  });

  it.each([[4, 'VERDE'], [4.01, 'AMARELO'], [8, 'AMARELO'], [8.01, 'VERMELHO']] as const)(
    'classifica Delay de %s', (valor, cor) => {
      expect(classificarIndicador('Delay', valor, 4, 8, 'resumo')).toBe(cor);
    },
  );

  it('mantém a regra do resumo quando os limites de OEE vêm invertidos', () => {
    expect(classificarIndicador('OEE', 80, 75, 85, 'resumo')).toBe('AMARELO');
  });

  it.each([
    [74.99, 'VERMELHO', 'VERMELHO'], [75, 'VERDE', 'AMARELO'],
    [83.32, 'VERDE', 'AMARELO'], [85, 'VERDE', 'VERDE'],
  ] as const)('preserva o OEE de %s em cada rota', (valor, resumo, painel) => {
    expect(classificarIndicador('OEE', valor, 85, 75, 'resumo')).toBe(resumo);
    expect(classificarIndicador('OEE', valor, 85, 75, 'dashboard')).toBe(painel);
  });
});
