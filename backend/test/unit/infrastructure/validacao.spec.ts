import { ResumoReuniaoParamsDto } from '../../../src/infrastructure/http/dtos/reunioes/resumo-reuniao-params.dto';
import { criarExcecaoValidacao, criarPipeValidacao } from '../../../src/infrastructure/http/validation/criar-excecao-validacao';

describe('Validação de parâmetros', () => {
  it('rejeita ID inválido com o erro do legado', async () => {
    const pipe = criarPipeValidacao();
    await expect(pipe.transform({ id: 'abc' }, { type: 'param', metatype: ResumoReuniaoParamsDto }))
      .rejects.toMatchObject({ status: 400, response: { erro: 'ID de reunião inválido' } });
  });

  it('usa erro genérico para campo sem mensagem específica', () => {
    expect(criarExcecaoValidacao([{ property: 'outro' }]).getResponse())
      .toEqual({ erro: 'Parâmetros inválidos' });
  });
});
