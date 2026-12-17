import { ArgumentsHost, Catch, HttpException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import type { Resposta } from './log-requisicao';

@Catch()
export class FiltroErroInesperado extends BaseExceptionFilter<unknown> {
  override handleUnknownError(erro: unknown, host: ArgumentsHost): void {
    const resposta = host.switchToHttp().getResponse<Resposta>();
    resposta.tipoErro = erro instanceof Error ? erro.constructor.name : 'ErroDesconhecido';

    // Preserva o corpo padrão do Nest sem registrar a exceção bruta do driver SQL.
    const corpo = this.isHttpError(erro)
      ? { statusCode: erro.statusCode, message: erro.message }
      : { statusCode: 500, message: 'Internal server error' };
    super.catch(new HttpException(corpo, corpo.statusCode), host);
  }
}
