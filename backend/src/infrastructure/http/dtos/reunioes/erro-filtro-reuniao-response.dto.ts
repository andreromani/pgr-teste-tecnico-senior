import { ApiPropertyOptional } from '@nestjs/swagger';
import { ErroResponseDto } from '../erro-consulta-response.dto';
import { niveis } from '../../validation/niveis';

export class ErroFiltroReuniaoResponseDto extends ErroResponseDto {
  @ApiPropertyOptional({ example: 'abc' })
  readonly valor_recebido?: string;

  @ApiPropertyOptional({ type: [String], example: niveis })
  readonly valores_aceitos?: string[];
}
