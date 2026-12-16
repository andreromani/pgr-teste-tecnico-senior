import { Transform } from 'class-transformer';
import { Matches } from 'class-validator';

export class DashboardParamsDto {
  @Transform(({ value }) => value?.trim())
  @Matches(/^\d+$/, { message: 'ID de planta inválido' })
  plantaId!: string;
}
