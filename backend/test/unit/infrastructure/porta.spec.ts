import { obterPorta } from '../../../src/infrastructure/config/porta';

describe('Porta HTTP', () => {
  it('usa a porta 3000 por padrão', () => {
    expect(obterPorta()).toBe(3000);
  });

  it('aceita a porta definida pelo ambiente', () => {
    expect(obterPorta('8080')).toBe(8080);
  });

  it.each(['', '0', '-1', '1.5', '65536', '3000abc'])('rejeita "%s"', (valor) => {
    expect(() => obterPorta(valor)).toThrow('PORT');
  });
});
