export type Semaforo = 'VERDE' | 'AMARELO' | 'VERMELHO';

export function converterNumeroLegado(texto: string | null): number | null {
  const valor = texto?.trim();
  if (!valor) return null;

  // O legado tenta primeiro InvariantCulture, que aceita vírgulas de agrupamento.
  const normalizado = /^[+-]?\d[\d,]*(\.\d*)?([eE][+-]?\d+)?$/.test(valor)
    ? valor.replaceAll(',', '')
    : valor.replace(',', '.');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(normalizado)) return null;
  const numero = Number(normalizado);
  return Number.isFinite(numero) ? numero : null;
}

export function classificarIndicador(
  nome: string,
  valor: number,
  verde: number,
  amarelo: number,
  contexto: 'resumo' | 'dashboard',
): Semaforo {
  if (nome === 'OEE') {
    // No resumo legado a faixa de alerta do OEE também aparece verde.
    if (contexto === 'resumo') {
      if (valor >= amarelo) return 'VERDE';
      return valor >= verde ? 'AMARELO' : 'VERMELHO';
    }
    if (valor >= verde) return 'VERDE';
    return valor >= amarelo ? 'AMARELO' : 'VERMELHO';
  }
  if (valor <= verde) return 'VERDE';
  return valor <= amarelo ? 'AMARELO' : 'VERMELHO';
}
