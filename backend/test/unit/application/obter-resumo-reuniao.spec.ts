import type { DadosReuniao } from '../../../src/application/dtos/reunioes/resumo-reuniao.dto';
import { ObterResumoReuniaoUseCase } from '../../../src/application/use-cases/reunioes/obter-resumo-reuniao.use-case';

describe('Resumo de reunião', () => {
  it('retorna null quando não há reunião', async () => {
    const obter = jest.fn().mockResolvedValue(null);
    expect(await new ObterResumoReuniaoUseCase({ obter }).executar('999999')).toBeNull();
    expect(obter).toHaveBeenCalledWith('999999');
  });

  it.each([
    ['0', true, 0, 'VERDE', '7.5', 7.5],
    [null, true, 10, 'VERMELHO', null, 8],
    ['inválido', false, 10, 'VERDE', '0', 0],
    [null, true, 10, 'VERMELHO', 'inválida', 8],
  ] as const)('soma pilares, aplica override %s, definição %s, valor %s, cor %s e meta %s', async (
    override, definido, efetivo, cor, metaPeriodo, meta,
  ) => {
    const dados: DadosReuniao = {
      reuniao: {
        id: 1, planta_id: 1, planta: null, nivel: 'N1', data_reuniao: '2026-01-01',
        dia_semana: '', inicio: '', fim: '', status: '', campo_timer_segundos: 999, resumo_texto: '',
      },
      participantes: [], planos_acao: [], piaps: [], comentarios: [],
      pilares: [10, 20].map((timer_segundos, ordem) => ({
        pilar_id: ordem + 1, ordem, descricao: '', timer_segundos, observacao: '',
      })),
      medicoes: [{
        id: 1, indicador_id: 1, nome: 'Delay', unidade: '%', periodo: '2026-01-01',
        real: 10, acumulado: 8, override_valor: override, origem: 'OVERRIDE_MANUAL',
        limite_verde: 4, limite_amarelo: 8, tem_definicao: definido,
        meta_periodo: metaPeriodo, meta_padrao: 8,
      }],
    };
    const obter = jest.fn().mockResolvedValue(dados);
    const resumo = await new ObterResumoReuniaoUseCase({ obter }).executar('1');
    expect(resumo?.tempo_total_pilares_segundos).toBe(30);
    expect(resumo?.indicadores[0]).toMatchObject({
      real: 10, override_valor: override === '0' ? 0 : null, valor_efetivo: efetivo, meta, semaforo: cor,
    });
  });
});
