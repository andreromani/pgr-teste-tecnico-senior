import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('dashboard_snapshot')
export class DashboardSnapshotOrm {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: string;

  @Column({ type: 'integer', name: 'planta_id', nullable: true })
  plantaId!: number | null;

  @Column({ type: 'date', nullable: true })
  periodo!: string | null;

  @Column({ type: 'double precision', nullable: true })
  delay!: number | null;

  @Column({ type: 'double precision', name: 'speed_loss', nullable: true })
  speedLoss!: number | null;

  @Column({ type: 'double precision', nullable: true })
  waste!: number | null;

  @Column({ type: 'double precision', nullable: true })
  oee!: number | null;

  @Column({ type: 'jsonb', name: 'kpi_json', nullable: true })
  kpiJson!: unknown;

  @Column({ type: 'boolean', nullable: true, default: false })
  recalculado!: boolean | null;
}
