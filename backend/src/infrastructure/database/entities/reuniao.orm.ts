import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('reuniao')
export class ReuniaoOrm {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: string;

  @Column({ type: 'integer', name: 'planta_id', nullable: true })
  plantaId!: number | null;

  @Column({ type: 'varchar', length: 2 })
  nivel!: string;

  @Column({ type: 'date', name: 'data_reuniao' })
  dataReuniao!: string;

  @Column({ type: 'varchar', name: 'dia_semana', length: 15, nullable: true })
  diaSemana!: string | null;

  @Column({ type: 'timestamp', nullable: true })
  inicio!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  fim!: Date | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  status!: string | null;

  @Column({ type: 'integer', name: 'campo_timer_segundos', nullable: true, default: 0 })
  campoTimerSegundos!: number | null;

  @Column({ type: 'text', name: 'resumo_texto', nullable: true })
  resumoTexto!: string | null;

  @Column({ type: 'timestamp', name: 'calculado_at', nullable: true })
  calculadoAt!: Date | null;
}
