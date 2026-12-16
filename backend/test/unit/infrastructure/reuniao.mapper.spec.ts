import { mapearListagem } from '../../../src/infrastructure/http/mappers/reuniao.mapper';

describe('Mapeamento da listagem de reuniões', () => {
  it('preserva a ordem pública e descarta colunas internas', () => {
    const item = {
      nivel: 'N2', id: 2, planta_id: 5, planta_nome: 'Beta', data_reuniao: '2026-01-01',
      dia_semana: 'quinta-feira', inicio: '', fim: '', status: 'ABERTA', campo_timer_segundos: 0,
      resumo_texto: '', total_participantes: 3, total_presentes: 2, total_piaps: 0, total_planos_abertos: 1,
    };
    const linha = { ...item, interno: true };
    const dto = mapearListagem([linha], 12, 1);
    expect(dto).toEqual({ total: 1, tempo_ms: 12, consultas_sql: 1, itens: [item] });
    expect(Object.keys(dto.itens[0]).slice(0, 4)).toEqual(['id', 'planta_id', 'planta_nome', 'nivel']);
  });

  it('mantém a coleção vazia e as métricas', () => {
    expect(mapearListagem([], 0, 1)).toEqual({ total: 0, tempo_ms: 0, consultas_sql: 1, itens: [] });
  });
});
