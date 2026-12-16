import { mapearResumo } from '../../../src/infrastructure/http/mappers/resumo-reuniao.mapper';

describe('Mapeamento do resumo de reunião', () => {
  it('ordena os campos, preserva nulos e separa os tempos da reunião e dos pilares', () => {
    const reuniao = {
      nivel: 'N1', id: 1, planta_id: 0, planta: null, data_reuniao: '2026-01-01',
      dia_semana: '', inicio: '', fim: '', status: '', campo_timer_segundos: 15, resumo_texto: '',
    };
    const participante = { nome: 'Ana', pessoa_id: 3, cargo: null, email: null, presente: false, papel: '' };
    const linha = { ...participante, interno: true };
    const dto = mapearResumo({
      reuniao, participantes: [linha],
      tempo_total_pilares_segundos: 42, pilares: [], indicadores: [], planos_acao: [], piaps: [],
      comentarios: [{ texto: null, autor: 'Ana', id: 5, criado_em: '' }],
    }, 13, 7);
    expect(dto).toMatchObject({ tempo_ms: 13, consultas_sql: 7, reuniao, tempo_total_pilares_segundos: 42 });
    expect(Object.keys(dto.reuniao).slice(0, 4)).toEqual(['id', 'planta_id', 'planta', 'nivel']);
    expect(dto.participantes).toEqual([participante]);
    expect(Object.keys(dto.comentarios[0])).toEqual(['id', 'autor', 'texto', 'criado_em']);
  });
});
