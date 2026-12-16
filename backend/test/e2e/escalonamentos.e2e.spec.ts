import request from 'supertest';
import { iniciarAplicacao } from '../fixtures/aplicacao';
import { abrirBancoTemporario } from '../fixtures/postgres';

it('retorna a trilha em uma consulta e valida a origem antes do destino', async () => {
  const banco = await abrirBancoTemporario();
  const app = await iniciarAplicacao(banco);
  try {
    const http = request(app.getHttpServer());
    const { body } = await http.get('/api/escalonamentos').expect(200);
    expect(body).toMatchObject({
      total: 2, consultas_sql: 1,
      itens: [
        { id: 1, escalonamento_anterior: null },
        { id: 2, escalonamento_anterior: { id: 1 } },
      ],
    });
    await http.get('/api/escalonamentos?nivelDestino=N6&nivelOrigem=N0')
      .expect(400, { erro: 'nivelOrigem inválido' });
    await http.get('/api/escalonamentos?nivelDestino=N6')
      .expect(400, { erro: 'nivelDestino inválido' });
  } finally {
    await app.close();
  }
});
