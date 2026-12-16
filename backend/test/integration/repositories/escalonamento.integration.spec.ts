import { TypeOrmEscalonamentoRepository } from '../../../src/infrastructure/database/repositories/typeorm-escalonamento.repository';
import { abrirBancoTemporario } from '../../fixtures/postgres';

it('preserva eventos sem vínculo e busca o anterior fora do filtro', async () => {
  const banco = await abrirBancoTemporario();
  try {
    await banco.query(`
      INSERT INTO pg_temp.escalonamento (id, piap_id, nivel_origem, nivel_destino, campo_escalonado_id)
      VALUES (3, 1, 'N3', 'N4', 2), (4, NULL, 'N3', 'N4', 999), (5, 1, 'N3', 'N5', 3);
    `);
    const repo = new TypeOrmEscalonamentoRepository(banco);
    const itens = await repo.listar({ nivelOrigem: 'N3', nivelDestino: 'N4' }, 15);
    expect(itens).toMatchObject([
      { id: 3, escalonamento_anterior: { id: 2 }, piap_resumo: { planta_id: 0 } },
      { id: 4, campo_escalonado_id: 999, escalonamento_anterior: null, piap_resumo: null },
    ]);
    expect(await repo.listar({ nivelOrigem: 'N3' }, 1)).toMatchObject([{ id: 3 }]);
  } finally {
    await banco.destroy();
  }
});
