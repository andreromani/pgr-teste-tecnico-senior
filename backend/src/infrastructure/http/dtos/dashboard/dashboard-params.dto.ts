import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { Matches } from 'class-validator';

export class DashboardParamsDto {
  @ApiProperty({ description: 'Identificador numérico da planta', example: '2' })
  @Transform(({ value }) => value?.trim())
  @Matches(/^\d+$/, { message: 'ID de planta inválido' })
  plantaId!: string;
}
