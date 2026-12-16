export class HealthResponseDto {
  readonly status = 'ok';
  readonly servico = 'cr-digital-legado';
  readonly banco = 'postgres';
  readonly ultimaRequisicaoEm: string | null;
  readonly consultasAcumuladas: number;

  constructor(ultimaRequisicaoEm: string | null, consultasAcumuladas: number) {
    this.ultimaRequisicaoEm = ultimaRequisicaoEm;
    this.consultasAcumuladas = consultasAcumuladas;
  }
}
