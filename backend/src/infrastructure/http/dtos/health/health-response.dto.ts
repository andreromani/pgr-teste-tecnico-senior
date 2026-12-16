export class HealthResponseDto {
  readonly status!: 'ok';
  readonly servico!: 'cr-digital-legado';
  readonly banco!: 'postgres';
  readonly ultimaRequisicaoEm!: string | null;
  readonly consultasAcumuladas!: number;
}
