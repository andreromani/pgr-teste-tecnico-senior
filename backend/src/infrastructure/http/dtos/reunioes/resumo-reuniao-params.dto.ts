import { Transform } from 'class-transformer';
import { Matches } from 'class-validator';

export class ResumoReuniaoParamsDto {
  @Transform(({ value }) => value?.trim())
  @Matches(/^\d+$/, { message: 'ID de reunião inválido' })
  id!: string;
}
