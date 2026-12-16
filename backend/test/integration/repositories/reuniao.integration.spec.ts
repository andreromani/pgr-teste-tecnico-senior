import type { DataSource } from 'typeorm';
import { TypeOrmReuniaoRepository } from '../../../src/infrastructure/database/repositories/typeorm-reuniao.repository';
import { abrirBancoTemporario } from '../../fixtures/postgres';

describe('Consulta de reuniões no PostgreSQL', () => {
  let banco: DataSource;
  let repositorio: TypeOrmReuniaoRepository;

  beforeAll(async () => {
    banco = await abrirBancoTemporario();
    repositorio = new TypeOrmReuniaoRepository(banco);
  });
  afterAll(async () => { await banco?.destroy(); });

  it('agrega sem multiplicar registros e exclui planos cancelados ou concluídos', async () => {
    const pagina = await repositorio.listar({ plantaId: '1', nivel: 'N2' }, 2);
    expect(pagina.map(r => r.id)).toEqual([1, 2]);
    expect(pagina[0]).toMatchObject({
      planta_nome: 'Beta (B)', total_participantes: 2, total_presentes: 1,
      total_piaps: 2, total_planos_abertos: 1,
    });
    expect(pagina[1]).toMatchObject({ total_participantes: 0, total_piaps: 0, total_planos_abertos: 0 });
  });

  it.each([
    [6, 14, [1]], [14, 22, [2]], [22, 6, [3, 4]],
  ] as const)('respeita a faixa [%s, %s) inclusive na virada do dia', async (inicio, fim, ids) => {
    const itens = await repositorio.listar({ faixa: [inicio, fim] }, 12);
    expect(itens.map(item => item.id)).toEqual(ids);
  });

  it('respeita os dois filtros simultaneamente', async () => {
    expect(await repositorio.listar({ plantaId: '1', nivel: 'N1' }, 12)).toEqual([]);
    expect(await repositorio.listar({ plantaId: '2', nivel: 'N2' }, 12)).toEqual([]);
  });
});
