import type { DataSource } from 'typeorm';
import { TypeOrmResumoReuniaoRepository } from '../../../src/infrastructure/database/repositories/typeorm-resumo-reuniao.repository';
import { abrirBancoTemporario } from '../../fixtures/postgres';

describe('Resumo de reunião no PostgreSQL', () => {
  let banco: DataSource;
  let repositorio: TypeOrmResumoReuniaoRepository;

  beforeAll(async () => {
    banco = await abrirBancoTemporario();
    repositorio = new TypeOrmResumoReuniaoRepository(banco);
  });
  afterAll(async () => { await banco?.destroy(); });

  it('consulta o maior BIGINT e descarta IDs maiores antes de acessar o banco', async () => {
    const consulta = jest.spyOn(banco, 'createQueryBuilder');
    try {
      expect(await repositorio.obter('9223372036854775808')).toBeNull();
      expect(consulta).not.toHaveBeenCalled();
      expect(await repositorio.obter('9223372036854775807')).toBeNull();
      expect(consulta).toHaveBeenCalledTimes(1);
    } finally {
      consulta.mockRestore();
    }
  });

  it('separa comentários por entidade mesmo quando os IDs coincidem', async () => {
    const dados = await repositorio.obter('1');
    expect(dados?.comentarios).toEqual([expect.objectContaining({ autor: 'Bruno', texto: 'Da reunião' })]);
    expect(dados?.planos_acao[0].comentarios).toEqual([{ texto: 'Do plano', criado_em: '' }]);
    expect(dados?.planos_acao[1].comentarios).toEqual([]);
    expect(dados?.piaps[0].escalonamentos.map(e => e.campo_escalonado_id)).toEqual([null, 1]);
    expect(dados?.piaps[1].escalonamentos).toEqual([]);
    expect(dados?.medicoes[0]).toMatchObject({ real: 10, override_valor: '0', limite_verde: 4 });
  });

  it('seleciona a primeira meta da planta, indicador e período sem multiplicar medições', async () => {
    await banco.query(`
      INSERT INTO pg_temp.planta (id, nome, codigo) VALUES (2, 'Outra', 'O');
      INSERT INTO pg_temp.indicador (id, nome) VALUES (2, 'Waste');
      INSERT INTO pg_temp.meta_indicador (id, planta_id, indicador_id, periodo, valor) VALUES
        (1, 2, 1, '2026-01-01', '99'), (2, 1, 2, '2026-01-01', '98'),
        (3, 1, 1, '2026-01-02', '97'), (5, 1, 1, '2026-01-01', '96'),
        (4, 1, 1, '2026-01-01', '7.5');
    `);
    const dados = await repositorio.obter('1');
    expect(dados?.medicoes).toMatchObject([{ id: 1, meta_periodo: '7.5' }]);
  });

  it('distingue coleções vazias de reunião inexistente', async () => {
    expect(await repositorio.obter('2')).toMatchObject({
      planos_acao: [], piaps: [], comentarios: [], participantes: [], pilares: [], medicoes: [],
    });
    expect(await repositorio.obter('99')).toBeNull();
  });
});
