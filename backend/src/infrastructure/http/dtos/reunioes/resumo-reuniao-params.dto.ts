import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { Matches } from 'class-validator';

export class ResumoReuniaoParamsDto {
  @ApiProperty({ description: 'Identificador numérico da reunião', example: '1' })
  @Transform(({ value }) => value?.trim())
  @Matches(/^\d+$/, { message: 'ID de reunião inválido' })
  id!: string;
}
