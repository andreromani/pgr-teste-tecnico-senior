export class HealthErroResponseDto {
  readonly status = 'erro';
  readonly servico = 'cr-digital-legado';
  readonly banco = 'offline';
  readonly detalhe = 'Falha ao verificar banco';
}
