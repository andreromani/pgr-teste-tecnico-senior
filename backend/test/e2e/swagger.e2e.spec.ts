import request from 'supertest';
import { iniciarAplicacao } from '../fixtures/aplicacao';
import { abrirBancoTemporario } from '../fixtures/postgres';

it('publica a interface e os contratos das seis consultas', async () => {
  const app = await iniciarAplicacao(await abrirBancoTemporario());
  try {
    const http = request(app.getHttpServer());
    await http.get('/docs').expect(200).expect(/id="swagger-ui"/);
    await http.get('/docs/swagger-ui-bundle.js').expect(200);
    const { body } = await http.get('/docs-json').expect(200);
    const rotas = {
      '/health': [],
      '/api/reunioes': ['plantaId', 'nivel', 'turno'],
      '/api/reunioes/{id}/resumo': ['id'],
      '/api/dashboard/{plantaId}': ['plantaId', 'dias'],
      '/api/piaps': ['status', 'top3'],
      '/api/escalonamentos': ['nivelOrigem', 'nivelDestino'],
    };
    expect(Object.keys(body.paths).sort()).toEqual(Object.keys(rotas).sort());
    for (const [rota, nomes] of Object.entries(rotas)) {
      const { parameters, responses } = body.paths[rota].get;
      expect(parameters.map((p: { name: string }) => p.name).sort()).toEqual(nomes.sort());
      for (const parametro of parameters) {
        expect(parametro.required).toBe(parametro.in === 'path');
      }
      expect(responses[500]).toBeDefined();
      if (rota !== '/health') expect(responses[400]).toBeDefined();
      if (rota.includes('{')) expect(responses[404]).toBeDefined();
      const referencia = responses[200].content['application/json'].schema.$ref;
      expect(referencia).toMatch(/^#\/components\/schemas\/\w+ResponseDto$/);
      const { properties } = body.components.schemas[referencia.split('/').pop()];
      for (const campo of Object.values<{ type?: string; items?: { $ref: string } }>(properties)) {
        if (campo.type === 'array') {
          expect(campo.items?.$ref).toMatch(/^#\/components\/schemas\/\w+ResponseDto$/);
        }
      }
      const resposta = await http.get(rota.replace('{id}', '1').replace('{plantaId}', '1')).expect(200);
      expect(Object.keys(properties).sort()).toEqual(Object.keys(resposta.body).sort());
    }
  } finally {
    await app.close();
  }
}, 60000);
