export class ReuniaoItemResponseDto {
  readonly id!: number;
  readonly planta_id!: number;
  readonly planta_nome!: string;
  readonly nivel!: string;
  readonly data_reuniao!: string;
  readonly dia_semana!: string;
  readonly inicio!: string;
  readonly fim!: string;
  readonly status!: string;
  readonly campo_timer_segundos!: number;
  readonly resumo_texto!: string;
  readonly total_participantes!: number;
  readonly total_presentes!: number;
  readonly total_piaps!: number;
  readonly total_planos_abertos!: number;
}
