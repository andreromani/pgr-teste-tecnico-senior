import { ReuniaoItemResponseDto } from './reuniao-item-response.dto';

export class ListarReunioesResponseDto {
  readonly total: number;
  readonly tempo_ms: number;
  readonly consultas_sql: number;
  readonly itens: ReuniaoItemResponseDto[];

  constructor(itens: ReuniaoItemResponseDto[], tempoMs: number, consultasSql: number) {
    this.total = itens.length;
    this.tempo_ms = tempoMs;
    this.consultas_sql = consultasSql;
    this.itens = itens;
  }
}
