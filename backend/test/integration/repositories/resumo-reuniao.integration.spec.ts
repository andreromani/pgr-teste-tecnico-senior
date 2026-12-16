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

  it('separa comentários por entidade mesmo quando os IDs coincidem', async () => {
    const dados = await repositorio.obter('1');
    expect(dados?.comentarios).toEqual([expect.objectContaining({ autor: 'Bruno', texto: 'Da reunião' })]);
    expect(dados?.planos_acao[0].comentarios).toEqual([{ texto: 'Do plano', criado_em: '' }]);
    expect(dados?.planos_acao[1].comentarios).toEqual([]);
    expect(dados?.piaps[0].escalonamentos.map(e => e.campo_escalonado_id)).toEqual([null, 1]);
    expect(dados?.piaps[1].escalonamentos).toEqual([]);
    expect(dados?.medicoes[0]).toMatchObject({ real: 10, override_valor: '0', limite_verde: 4 });
  });

  it('distingue coleções vazias de reunião inexistente', async () => {
    expect(await repositorio.obter('2')).toMatchObject({
      planos_acao: [], piaps: [], comentarios: [], participantes: [], pilares: [], medicoes: [],
    });
    expect(await repositorio.obter('99')).toBeNull();
  });
});
