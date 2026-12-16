import { test } from 'node:test';
import assert from 'node:assert/strict';

async function consultar(porta, filtros) {
  const resposta = await fetch(`http://localhost:${porta}/api/reunioes${filtros}`);
  const { tempo_ms, consultas_sql, ...dados } = await resposta.json();
  return { status: resposta.status, dados, tempo_ms, consultas_sql };
}

for (const filtros of [
  '', '?plantaId=2&nivel=n4', '?turno=A', '?turno=tarde', '?turno=NOITE',
  '?turno=X', '?plantaId=999999', '?plantaId=abc', '?nivel=N6',
  '?plantaId=1&plantaId=2', '?nivel=N1&nivel=N1', '?plantaId=%20abc%20&nivel=xx',
  '?plantaId=&nivel=%20&extra=1', '?plantaId=%202%20&nivel=%20n4%20&turno=b',
]) {
  test(`GET /api/reunioes${filtros}`, async (t) => {
    const legado = await consultar(3300, filtros);
    const novo = await consultar(3000, filtros);
    assert.equal(novo.status, legado.status);
    assert.deepEqual(novo.dados, legado.dados);
    if (legado.status === 200) {
      novo.dados.itens.forEach((item, indice) => {
        assert.deepEqual(Object.keys(item), Object.keys(legado.dados.itens[indice]));
      });
      assert.equal(novo.consultas_sql, 1);
      t.diagnostic(`Legado: ${legado.tempo_ms} ms, ${legado.consultas_sql} SQL. NestJS: ${novo.tempo_ms} ms, 1 SQL.`);
    } else {
      assert.equal(novo.status, 400);
    }
  });
}
