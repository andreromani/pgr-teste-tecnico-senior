import { ArgumentsHost, Catch, HttpException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import type { Resposta } from './log-requisicao';

@Catch()
export class FiltroErroInesperado extends BaseExceptionFilter<unknown> {
  override catch(erro: unknown, host: ArgumentsHost): void {
    if (!(erro instanceof HttpException) || erro.getStatus() >= 500) {
      const causa = erro instanceof HttpException ? erro.cause ?? erro : erro;
      const resposta = host.switchToHttp().getResponse<Resposta>();
      resposta.tipoErro = causa instanceof Error ? causa.constructor.name : 'ErroDesconhecido';
    }
    super.catch(erro, host);
  }

  override handleUnknownError(erro: unknown, host: ArgumentsHost): void {
    // Preserva o corpo padrão do Nest sem registrar a exceção bruta do driver SQL.
    const corpo = this.isHttpError(erro)
      ? { statusCode: erro.statusCode, message: erro.message }
      : { statusCode: 500, message: 'Internal server error' };
    super.catch(new HttpException(corpo, corpo.statusCode), host);
  }
}
