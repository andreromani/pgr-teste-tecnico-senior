import { TypeOrmPiapRepository } from '../../../src/infrastructure/database/repositories/typeorm-piap.repository';
import { abrirBancoTemporario } from '../../fixtures/postgres';

it('limita os comentários por PIAP e ignora outras entidades', async () => {
  const banco = await abrirBancoTemporario();
  try {
    await banco.query(`
      INSERT INTO pg_temp.comentario (id, entidade_tipo, entidade_id, criado_em)
      SELECT n, 'PIAP', 1, timestamp '2026-01-01' + n * interval '1 day' FROM generate_series(4, 10) n;
      INSERT INTO pg_temp.comentario (id, entidade_tipo, entidade_id, pessoa_id) VALUES (11, 'PIAP', 2, 2);
    `);
    const repo = new TypeOrmPiapRepository(banco);
    const comentarios = await repo.listarComentarios([1, 2]);
    expect(comentarios.filter(c => c.piap_id === 1)).toHaveLength(5);
    expect(comentarios).toContainEqual(expect.objectContaining({ id: 11, autor: 'Bruno' }));
    expect(comentarios).toContainEqual(expect.objectContaining({ id: 10, autor: 'N/A' }));
    expect(comentarios.some(c => [1, 2, 4, 5].includes(c.id))).toBe(false);
  } finally {
    await banco.destroy();
  }
});
