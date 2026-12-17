import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional } from 'class-validator';

function interpretarDias(valor: unknown): number | undefined {
  if (typeof valor !== 'string' || !/^[+-]?\d+$/.test(valor.trim())) return undefined;
  const numero = Number(valor);
  return Number.isSafeInteger(numero) ? numero : undefined;
}

export class DashboardQueryDto {
  @ApiPropertyOptional({ type: 'integer', default: 10, description: 'De 1 a 30 registros. Valores inválidos usam 10. Datas podem se repetir.' })
  @Transform(({ value }) => interpretarDias(value))
  @IsOptional()
  @IsInt()
  dias?: number;
}
