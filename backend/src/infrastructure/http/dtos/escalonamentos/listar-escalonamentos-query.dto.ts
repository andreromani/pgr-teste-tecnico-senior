import { Transform } from 'class-transformer';
import { IsOptional, Matches } from 'class-validator';
import type { ListarEscalonamentosInput } from '../../../../application/dtos/escalonamentos/escalonamento.dto';

function normalizarNivel({ value }: { value: unknown }): string | undefined {
  return String(value).trim().toUpperCase() || undefined;
}

export class ListarEscalonamentosQueryDto implements ListarEscalonamentosInput {
  @Transform(normalizarNivel)
  @IsOptional()
  @Matches(/^N[1-5]$/, { message: 'nivelOrigem inválido' })
  nivelOrigem?: string;

  @Transform(normalizarNivel)
  @IsOptional()
  @Matches(/^N[1-5]$/, { message: 'nivelDestino inválido' })
  nivelDestino?: string;
}
