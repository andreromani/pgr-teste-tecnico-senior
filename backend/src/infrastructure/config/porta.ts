export function obterPorta(valor?: string): number {
  if (valor === undefined) return 3000;

  const porta = Number(valor);
  if (!/^\d+$/.test(valor) || porta < 1 || porta > 65535) {
    throw new Error('PORT deve ser um número inteiro entre 1 e 65535');
  }
  return porta;
}
