import { Transform } from 'class-transformer';
import { IsInt, IsOptional } from 'class-validator';

function interpretarDias(valor: unknown): number | undefined {
  if (typeof valor !== 'string' || !/^[+-]?\d+$/.test(valor.trim())) return undefined;
  const numero = Number(valor);
  return Number.isSafeInteger(numero) ? numero : undefined;
}

export class DashboardQueryDto {
  @Transform(({ value }) => interpretarDias(value))
  @IsOptional()
  @IsInt()
  dias?: number;
}
