-- Executar pelo psql a partir do diretório sql. Somente para uma base nova.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL search_path = public;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public') THEN
    RAISE EXCEPTION 'Carga cancelada. O schema public já contém tabelas.';
  END IF;
END $$;

\ir schema.sql
\copy planta FROM 'dados/planta.csv' WITH (FORMAT csv, HEADER MATCH)
\copy pessoa FROM 'dados/pessoa.csv' WITH (FORMAT csv, HEADER MATCH)
\copy pilar FROM 'dados/pilar.csv' WITH (FORMAT csv, HEADER MATCH)
\copy indicador (id,nome,unidade,meta,limite_verde,limite_amarelo) FROM 'dados/indicador.csv' WITH (FORMAT csv, HEADER MATCH)
\copy reuniao (id,planta_id,nivel,data_reuniao,dia_semana,inicio,fim,status,campo_timer_segundos,resumo_texto) FROM 'dados/reuniao.csv' WITH (FORMAT csv, HEADER MATCH)
\copy reuniao_usuario FROM 'dados/reuniao_usuario.csv' WITH (FORMAT csv, HEADER MATCH)
\copy reuniao_pilar FROM 'dados/reuniao_pilar.csv' WITH (FORMAT csv, HEADER MATCH)
\copy indicador_valor FROM 'dados/indicador_valor.csv' WITH (FORMAT csv, HEADER MATCH)
\copy meta_indicador FROM 'dados/meta_indicador.csv' WITH (FORMAT csv, HEADER MATCH)
\copy dashboard_snapshot FROM 'dados/dashboard_snapshot.csv' WITH (FORMAT csv, HEADER MATCH)
\copy plano_acao FROM 'dados/plano_acao.csv' WITH (FORMAT csv, HEADER MATCH)
\copy piap FROM 'dados/piap.csv' WITH (FORMAT csv, HEADER MATCH)
\copy escalonamento FROM 'dados/escalonamento.csv' WITH (FORMAT csv, HEADER MATCH)
\copy comentario FROM 'dados/comentario.csv' WITH (FORMAT csv, HEADER MATCH)

-- Os CSVs informam os IDs explicitamente. Posiciona as sequências após a carga.
DO $$
DECLARE
  tabela text;
BEGIN
  FOR tabela IN SELECT table_name FROM information_schema.columns
    WHERE table_schema = 'public' AND column_name = 'id' LOOP
    IF pg_get_serial_sequence(tabela, 'id') IS NOT NULL THEN
      EXECUTE format('SELECT setval(pg_get_serial_sequence(%L, ''id''), max(id)) FROM %I', tabela, tabela);
    END IF;
  END LOOP;
END $$;
COMMIT;
