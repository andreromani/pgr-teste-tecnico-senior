export function faixaDoTurno(turno?: string): [number, number] | undefined {
  switch (turno?.trim().toUpperCase()) {
    case 'A':
    case 'MANHA':
      return [6, 14];
    case 'B':
    case 'TARDE':
      return [14, 22];
    case 'C':
    case 'NOITE':
      return [22, 6];
  }
}
