import { BadRequestException, ValidationPipe } from '@nestjs/common';
import type { ValidationError } from 'class-validator';
import { niveis } from '../dtos/reunioes/listar-reunioes-query.dto';
import { DashboardParamsDto } from '../dtos/dashboard/dashboard-params.dto';

export function criarExcecaoValidacao(erros: ValidationError[]): BadRequestException {
  const id = erros.find((erro) => erro.property === 'id');
  if (id?.constraints?.matches) {
    return new BadRequestException({ erro: id.constraints.matches });
  }
  const planta = erros.find((erro) => erro.property === 'plantaId');
  if (planta?.target instanceof DashboardParamsDto) {
    return new BadRequestException({ erro: planta.constraints?.matches });
  }
  if (planta) {
    return new BadRequestException({ erro: 'plantaId inválido', valor_recebido: planta.value });
  }
  if (erros.some((erro) => erro.property === 'nivel')) {
    return new BadRequestException({ erro: 'nivel inválido', valores_aceitos: niveis });
  }
  return new BadRequestException({ erro: 'Parâmetros inválidos' });
}

export function criarPipeValidacao(): ValidationPipe {
  return new ValidationPipe({
    transform: true,
    whitelist: true,
    exceptionFactory: criarExcecaoValidacao,
  });
}
