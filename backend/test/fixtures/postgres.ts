import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { configurarBanco } from '../../src/infrastructure/database/banco';

export async function abrirBancoTemporario(): Promise<DataSource> {
  const schema = await readFile(resolve(__dirname, '../../../sql/schema.sql'), 'utf8');
  const config = configurarBanco(new ConfigService());
  if (config.type !== 'postgres') throw new Error('PostgreSQL necessário para integração');

  // Uma conexão por suíte mantém todas as consultas na mesma sessão temporária.
  const banco = new DataSource({
    ...config, type: 'postgres', poolSize: 1,
    extra: { options: '-c search_path=pg_temp' },
  });
  await banco.initialize();
  try {
    await banco.query(schema.replaceAll('CREATE TABLE IF NOT EXISTS', 'CREATE TEMP TABLE'));
    await banco.query(`
      INSERT INTO pg_temp.planta (id, nome, codigo) VALUES (1, 'Beta', 'B');
      INSERT INTO pg_temp.pessoa (id, nome) VALUES (1, 'Ana'), (2, 'Bruno');
      INSERT INTO pg_temp.reuniao (id, planta_id, nivel, data_reuniao, inicio)
        SELECT id, 1, 'N2', DATE '2026-01-01', TIMESTAMP '2026-01-01' + hora
        FROM (VALUES (1, INTERVAL '06:00'), (2, INTERVAL '14:00'),
                     (3, INTERVAL '22:00'), (4, INTERVAL '05:59')) AS turnos(id, hora);
      INSERT INTO pg_temp.reuniao_usuario (reuniao_id, pessoa_id, presente)
        VALUES (1, 1, true), (1, 2, false);
      INSERT INTO pg_temp.pilar (id, descricao, ordem) VALUES (1, 'Segurança', 1);
      INSERT INTO pg_temp.reuniao_pilar (reuniao_id, pilar_id, timer_segundos) VALUES (1, 1, 42);
      INSERT INTO pg_temp.indicador (id, nome, meta, limite_verde, limite_amarelo) VALUES (1, 'Delay', 8, 4, 8);
      INSERT INTO pg_temp.indicador_valor (id, reuniao_id, indicador_id, real, override_valor, periodo)
        VALUES (1, 1, 1, 10, '0', '2026-01-01');
      INSERT INTO pg_temp.plano_acao (id, reuniao_id, dono_id, status, concluido) VALUES
        (1, 1, 1, 'ABERTO', false), (2, 1, 2, 'CANCELADO', false),
        (3, 1, 1, 'CONCLUIDO', false), (4, 1, 1, 'ABERTO', true);
      INSERT INTO pg_temp.piap (id, reuniao_id) VALUES (1, 1), (2, 1);
      INSERT INTO pg_temp.escalonamento (id, piap_id, campo_escalonado_id)
        VALUES (1, 1, null), (2, 1, 1);
      INSERT INTO pg_temp.comentario (id, entidade_tipo, entidade_id, pessoa_id, texto)
        VALUES (1, 'PLANO', 1, 1, 'Do plano'), (2, 'REUNIAO', 1, 2, 'Da reunião'),
               (3, 'PIAP', 1, 1, 'Do PIAP');
    `);
    return banco;
  } catch (erro) {
    await banco.destroy();
    throw erro;
  }
}
