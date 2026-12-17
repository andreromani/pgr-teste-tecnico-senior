import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, Matches } from 'class-validator';
import type { ListarReunioesInput } from '../../../../application/dtos/reunioes/listar-reunioes.input';
import { niveis } from '../../validation/niveis';

// O legado combina valores repetidos com vírgulas.
function normalizar(valor: string | string[] | undefined): string | undefined {
  return valor?.toString().trim() || undefined;
}

export class ListarReunioesQueryDto implements ListarReunioesInput {
  @ApiPropertyOptional({ description: 'Identificador numérico da planta' })
  @Transform(({ value }) => {
    const id = normalizar(value);
    // Preserva a entrada original para a mensagem de erro.
    return id && !/^\d+$/.test(id) ? String(value) : id;
  })
  @IsOptional()
  @Matches(/^\d+$/)
  plantaId?: string;

  @ApiPropertyOptional({ enum: [...niveis], description: 'Aceita letras maiúsculas ou minúsculas.' })
  @Transform(({ value }) => normalizar(value)?.toUpperCase())
  @IsOptional()
  @IsIn(niveis)
  nivel?: string;

  @ApiPropertyOptional({ enum: ['A', 'B', 'C', 'MANHA', 'TARDE', 'NOITE'], description: 'A começa às 06h, B às 14h e C às 22h. Outros valores são ignorados.' })
  @Transform(({ value }) => normalizar(value)?.toUpperCase())
  @IsOptional()
  @IsString()
  turno?: string;
}
