import type { ReuniaoListada } from '../../../../application/dtos/reunioes/reuniao-listada.dto';

export class ReuniaoItemResponseDto implements ReuniaoListada {
  readonly id: number;
  readonly planta_id: number;
  readonly planta_nome: string;
  readonly nivel: string;
  readonly data_reuniao: string;
  readonly dia_semana: string;
  readonly inicio: string;
  readonly fim: string;
  readonly status: string;
  readonly campo_timer_segundos: number;
  readonly resumo_texto: string;
  readonly total_participantes: number;
  readonly total_presentes: number;
  readonly total_piaps: number;
  readonly total_planos_abertos: number;

  constructor(reuniao: ReuniaoListada) {
    this.id = reuniao.id;
    this.planta_id = reuniao.planta_id;
    this.planta_nome = reuniao.planta_nome;
    this.nivel = reuniao.nivel;
    this.data_reuniao = reuniao.data_reuniao;
    this.dia_semana = reuniao.dia_semana;
    this.inicio = reuniao.inicio;
    this.fim = reuniao.fim;
    this.status = reuniao.status;
    this.campo_timer_segundos = reuniao.campo_timer_segundos;
    this.resumo_texto = reuniao.resumo_texto;
    this.total_participantes = reuniao.total_participantes;
    this.total_presentes = reuniao.total_presentes;
    this.total_piaps = reuniao.total_piaps;
    this.total_planos_abertos = reuniao.total_planos_abertos;
  }
}
