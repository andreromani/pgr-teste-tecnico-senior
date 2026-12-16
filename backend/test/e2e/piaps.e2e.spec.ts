import request from 'supertest';
import { iniciarAplicacao } from '../fixtures/aplicacao';
import { abrirBancoTemporario } from '../fixtures/postgres';

it('filtra PIAPS e mantém coleções vazias e erros do legado', async () => {
  const banco = await abrirBancoTemporario();
  const app = await iniciarAplicacao(banco);
  try {
    const http = request(app.getHttpServer());
    const { body } = await http.get('/api/piaps?top3=nao').expect(200);
    expect(body).toMatchObject({
      total: 2, consultas_sql: 3,
      itens: [
        { id: 1, criado_por: null, escalonamentos: [{ id: 1 }, { id: 2 }], comentarios: [{ id: 3 }] },
        { id: 2, escalonamentos: [], comentarios: [] },
      ],
    });
    await http.get('/api/piaps?status=a-b').expect(400, { erro: 'Filtro de status inválido' });
    const vazio = await http.get('/api/piaps?top3=sim').expect(200);
    expect(vazio.body).toMatchObject({ total: 0, consultas_sql: 1, itens: [] });
  } finally {
    await app.close();
  }
});
