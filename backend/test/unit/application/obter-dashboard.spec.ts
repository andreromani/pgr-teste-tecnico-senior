import { ObterDashboardUseCase } from '../../../src/application/use-cases/dashboard/obter-dashboard.use-case';
import type { MedicaoDashboard, SnapshotRegistrado } from '../../../src/application/dtos/dashboard/dashboard.dto';

const snapshot: SnapshotRegistrado = {
  id: 1, planta_id: 2, periodo: '2026-01-01', delay: 1, speed_loss: 2, waste: 3,
  oee: 76, kpi_json: { tendencia: 'QUEDA' }, recalculado: false,
};
const medicao: MedicaoDashboard = {
  medicao_id: 5, indicador_id: 4, nome: 'OEE', unidade: '%', real: 80, acumulado: 85,
  periodo: snapshot.periodo, override_valor: null, meta_padrao: 85, meta_periodo: '90',
  limite_verde: 85, limite_amarelo: 75, tem_definicao: true, tipo_periodo: 'MES', origem: 'SISTEMA',
};

function preparar() {
  const repositorio = {
    buscarPlanta: jest.fn().mockResolvedValue({ id: 2, nome: 'Beta', codigo: 'B' }),
    listarSnapshots: jest.fn().mockResolvedValue([]),
    listarMedicoes: jest.fn().mockResolvedValue([]),
  };
  return { repositorio, caso: new ObterDashboardUseCase(repositorio) };
}

describe('ObterDashboardUseCase', () => {
  it('encerra a consulta se a planta não existir', async () => {
    const { caso, repositorio } = preparar();
    repositorio.buscarPlanta.mockResolvedValue(null);
    expect(await caso.executar('999')).toBeNull();
    expect(repositorio.listarSnapshots).not.toHaveBeenCalled();
  });

  it.each([[undefined, 10], [0, 10], [31, 10], [1, 1], [30, 30]] as const)(
    'converte dias=%s no limite %s sem buscar medições quando a página está vazia', async (dias, limite) => {
      const { caso, repositorio } = preparar();
      expect((await caso.executar('2', dias))?.snapshots).toEqual([]);
      expect(repositorio.listarSnapshots).toHaveBeenCalledWith(2, limite);
      expect(repositorio.listarMedicoes).not.toHaveBeenCalled();
    },
  );

  it('consulta cada data uma vez e mantém snapshots e medições independentes', async () => {
    const { caso, repositorio } = preparar();
    repositorio.listarSnapshots.mockResolvedValue([
      snapshot, { ...snapshot, id: 2, oee: 90 }, { ...snapshot, id: 3, periodo: '2025-12-31' },
    ]);
    repositorio.listarMedicoes.mockResolvedValue([medicao]);
    const dados = await caso.executar('2');
    expect(repositorio.listarMedicoes).toHaveBeenCalledTimes(1);
    expect(repositorio.listarMedicoes).toHaveBeenCalledWith(2, ['2026-01-01', '2025-12-31']);
    expect(dados?.snapshots[0].kpis[0]).toMatchObject({
      meta: 90, tipo_periodo: 'MES', valor_efetivo: 80, semaforo: 'AMARELO',
    });
    expect(dados?.snapshots[1].oee).toBe(90);
    expect(dados?.snapshots[1].kpis).toEqual(dados?.snapshots[0].kpis);
    expect(dados?.snapshots[2].kpis).toEqual([]);
  });

  it('respeita zero e usa meta padrão quando o texto é inválido', async () => {
    const { caso, repositorio } = preparar();
    repositorio.listarSnapshots.mockResolvedValue([snapshot]);
    repositorio.listarMedicoes.mockResolvedValue([
      { ...medicao, override_valor: '0', meta_periodo: 'x', tipo_periodo: null },
      { ...medicao, tem_definicao: false, meta_periodo: '0' },
    ]);
    expect((await caso.executar('2'))?.snapshots[0].kpis).toMatchObject([
      { real: 80, valor_efetivo: 0, meta: 85, tipo_periodo: 'DIA', semaforo: 'VERMELHO' },
      { meta: 0, semaforo: 'VERDE' },
    ]);
  });
});
