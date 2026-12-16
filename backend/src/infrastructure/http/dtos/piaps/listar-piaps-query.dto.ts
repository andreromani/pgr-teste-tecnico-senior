import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, Matches } from 'class-validator';
import type { ListarPiapsInput } from '../../../../application/dtos/piaps/piap.dto';

function converterTop3(valor: unknown): boolean | undefined {
  const texto = String(valor).trim().toLowerCase();
  if (['true', '1', 'sim'].includes(texto)) return true;
  if (['false', '0', 'nao'].includes(texto)) return false;
  return undefined;
}

export class ListarPiapsQueryDto implements ListarPiapsInput {
  @Transform(({ value }) => String(value).trim().toUpperCase() || undefined)
  @IsOptional()
  @Matches(/^[A-Z0-9_]+$/, { message: 'Filtro de status inválido' })
  status?: string;

  @Transform(({ value }) => converterTop3(value))
  @IsOptional()
  @IsBoolean()
  top3?: boolean;
}
