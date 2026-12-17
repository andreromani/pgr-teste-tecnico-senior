import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource, type EntitySubscriberInterface, type QueryRunner } from 'typeorm';
import { iniciarAplicacao } from '../fixtures/aplicacao';

interface Consulta {
  rota: string;
  sql: string;
  parametros?: unknown[];
}

interface Plano {
  'Shared Hit Blocks': number;
  'Shared Read Blocks': number;
  'Index Name'?: string;
  Plans?: Plano[];
}

function indices(plano: Plano): string[] {
  const nome = plano['Index Name'];
  return [...(nome?.startsWith('idx_') ? [nome] : []), ...(plano.Plans ?? []).flatMap(indices)];
}

async function capturar(app: INestApplication, banco: DataSource): Promise<Consulta[]> {
  const consultas: Consulta[] = [];
  let rota = '';
  const observador: EntitySubscriberInterface = {
    beforeQuery({ query, parameters }) {
      if (!/^(SELECT|WITH)\b/i.test(query)) throw new Error('Consulta inesperada');
      consultas.push({ rota, sql: query, parametros: parameters });
    },
  };
  banco.subscribers.push(observador);
  try {
    for (rota of [
      'reunioes', 'reunioes/1/resumo', 'reunioes/2/resumo', 'dashboard/2', 'piaps',
      'escalonamentos', 'escalonamentos?nivelOrigem=N5&nivelDestino=N1',
    ]) {
      await request(app.getHttpServer()).get('/api/' + rota).expect(200);
    }
    return consultas;
  } finally {
    banco.subscribers.splice(banco.subscribers.indexOf(observador), 1);
  }
}

async function medir(conexao: QueryRunner, consulta: Consulta): Promise<string> {
  const { sql, parametros, rota } = consulta;
  const tempos: number[] = [];
  const explain = 'EXPLAIN (ANALYZE, BUFFERS, TIMING OFF, FORMAT JSON) ';
  await conexao.query(explain + sql, parametros);
  for (let i = 0; i < 5; i++) {
    const [linha] = await conexao.query(explain + sql, parametros);
    const dados = linha['QUERY PLAN'][0];
    tempos.push(dados['Execution Time']);
    if (i === 4) {
      const plano: Plano = dados.Plan;
      const blocos = plano['Shared Hit Blocks'] + plano['Shared Read Blocks'];
      const tabela = sql.match(/FROM "([a-z_]+)"/)?.[1];
      console.log(rota, tabela, tempos.sort((a, b) => a - b)[2], blocos, indices(plano).join(','));
    }
  }
  return JSON.stringify(await conexao.query(sql, parametros));
}

async function comparar(): Promise<void> {
  const ddl = await readFile(resolve(__dirname, '../../../sql/indices.sql'), 'utf8');
  const app = await iniciarAplicacao();
  const banco = app.get(DataSource);
  const conexao = banco.createQueryRunner();
  try {
    const consultas = await capturar(app, banco);
    await conexao.startTransaction('REPEATABLE READ');
    await conexao.query("SET LOCAL lock_timeout = '2s'");
    const existentes = await conexao.query(
      'SELECT indexname FROM pg_indexes WHERE schemaname = current_schema() AND indexname = ANY($1)',
      [[...ddl.matchAll(/IF NOT EXISTS (idx_\w+)/g)].map(m => m[1])],
    );
    if (existentes.length) throw new Error('A base já possui índices candidatos. Use a base original.');
    console.log('Original — rota, tabela, mediana (ms), blocos, índices');
    const resultados = [];
    for (const consulta of consultas) resultados.push(await medir(conexao, consulta));
    await conexao.query(ddl);
    console.log('Com índices — rota, tabela, mediana (ms), blocos, índices');
    for (const [i, consulta] of consultas.entries()) {
      if (await medir(conexao, consulta) !== resultados[i]) {
        throw new Error('Resultado divergente em ' + consulta.rota);
      }
    }
    console.log(consultas.length, 'consultas com resultados idênticos');
  } finally {
    try {
      if (conexao.isTransactionActive) await conexao.rollbackTransaction();
    } finally {
      await conexao.release();
      await app.close();
    }
  }
}

comparar().catch((erro: Error) => {
  console.error(erro.message);
  process.exitCode = 1;
});
