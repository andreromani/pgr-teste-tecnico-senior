export function obterTendencia(json: unknown, oee: number, anterior?: number): string {
  if (!json || typeof json !== 'object') return 'ESTAVEL';
  const valor = 'tendencia' in json ? json.tendencia : 'trend' in json ? json.trend : null;
  if (typeof valor === 'string') return valor.trim() ? valor : 'ESTAVEL';

  // O legado só compara com o snapshot anterior quando a leitura da chave falha.
  if (valor != null && anterior !== undefined && anterior >= 0) {
    if (oee > anterior + 0.5) return 'MELHORA';
    if (oee < anterior - 0.5) return 'QUEDA';
  }
  return 'ESTAVEL';
}
