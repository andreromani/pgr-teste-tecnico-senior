-- Aplicar após a carga, em janela sem escritas concorrentes.
CREATE INDEX IF NOT EXISTS idx_piap_reuniao_id ON piap (reuniao_id);
CREATE INDEX IF NOT EXISTS idx_plano_acao_reuniao_id ON plano_acao (reuniao_id);
CREATE INDEX IF NOT EXISTS idx_comentario_entidade_tipo_entidade_id ON comentario (entidade_tipo, entidade_id);
CREATE INDEX IF NOT EXISTS idx_escalonamento_piap_id ON escalonamento (piap_id);
CREATE INDEX IF NOT EXISTS idx_indicador_valor_reuniao_id ON indicador_valor (reuniao_id);
CREATE INDEX IF NOT EXISTS idx_indicador_valor_planta_id_periodo ON indicador_valor (planta_id, periodo);
CREATE INDEX IF NOT EXISTS idx_meta_indicador_planta_id_periodo ON meta_indicador (planta_id, periodo);
CREATE INDEX IF NOT EXISTS idx_dashboard_snapshot_planta_id_periodo_id ON dashboard_snapshot (planta_id, periodo DESC, id DESC);
