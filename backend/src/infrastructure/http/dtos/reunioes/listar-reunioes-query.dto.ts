import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, Matches } from 'class-validator';
import type { ListarReunioesInput } from '../../../../application/dtos/reunioes/listar-reunioes.input';

export const niveis = ['N1', 'N2', 'N3', 'N4', 'N5'] as const;

// O legado combina valores repetidos com vírgulas.
function normalizar(valor: string | string[] | undefined): string | undefined {
  return valor?.toString().trim() || undefined;
}

export class ListarReunioesQueryDto implements ListarReunioesInput {
  @Transform(({ value }) => {
    const id = normalizar(value);
    // Preserva a entrada original para a mensagem de erro.
    return id && !/^\d+$/.test(id) ? String(value) : id;
  })
  @IsOptional()
  @Matches(/^\d+$/)
  plantaId?: string;

  @Transform(({ value }) => normalizar(value)?.toUpperCase())
  @IsOptional()
  @IsIn(niveis)
  nivel?: string;

  @Transform(({ value }) => normalizar(value)?.toUpperCase())
  @IsOptional()
  @IsString()
  turno?: string;
}
