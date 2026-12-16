import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('reuniao_pilar')
export class ReuniaoPilarOrm {
  @PrimaryColumn({ type: 'bigint', name: 'reuniao_id' })
  reuniaoId!: string;

  @PrimaryColumn({ type: 'integer', name: 'pilar_id' })
  pilarId!: number;

  @Column({ type: 'integer', name: 'timer_segundos', nullable: true, default: 0 })
  timerSegundos!: number | null;

  @Column({ type: 'text', nullable: true })
  observacao!: string | null;
}
