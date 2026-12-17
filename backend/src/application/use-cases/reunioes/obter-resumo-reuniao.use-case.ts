import { classificarIndicador, converterNumeroLegado } from '../../../domain/indicadores';
import type { IndicadorResumo, MedicaoRegistrada, ResumoReuniao } from '../../dtos/reunioes/resumo-reuniao.dto';
import type { ResumoReuniaoRepository } from '../../repositories/resumo-reuniao.repository';

function apurar(m: MedicaoRegistrada): IndicadorResumo {
  const override = converterNumeroLegado(m.override_valor);
  const efetivo = override ?? m.real;
  return {
    id: m.id,
    indicador_id: m.indicador_id,
    nome: m.nome,
    unidade: m.unidade,
    periodo: m.periodo,
    real: m.real,
    acumulado: m.acumulado,
    override_valor: override,
    valor_efetivo: efetivo,
    meta: converterNumeroLegado(m.meta_periodo) ?? m.meta_padrao,
    origem: m.origem,
    semaforo: m.tem_definicao
      ? classificarIndicador(m.nome, efetivo, m.limite_verde, m.limite_amarelo, 'resumo')
      : 'VERDE',
  };
}

export class ObterResumoReuniaoUseCase {
  constructor(private readonly repositorio: ResumoReuniaoRepository) {}

  async executar(id: string): Promise<ResumoReuniao | null> {
    const dados = await this.repositorio.obter(id);
    if (!dados) return null;

    const { medicoes, ...resumo } = dados;
    return {
      ...resumo,
      tempo_total_pilares_segundos: dados.pilares.reduce((total, p) => total + p.timer_segundos, 0),
      indicadores: medicoes.map(apurar),
    };
  }
}
