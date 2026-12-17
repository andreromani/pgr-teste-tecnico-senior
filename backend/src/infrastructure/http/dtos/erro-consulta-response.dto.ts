import { ApiProperty } from '@nestjs/swagger';

export class ErroResponseDto {
  @ApiProperty()
  readonly erro!: string;
}

export class ErroConsultaResponseDto extends ErroResponseDto {
  @ApiProperty()
  readonly detalhe!: string;
}
