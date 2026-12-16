import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('meta_indicador')
export class MetaIndicadorOrm {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: string;

  @Column({ type: 'integer', name: 'planta_id', nullable: true })
  plantaId!: number | null;

  @Column({ type: 'integer', name: 'indicador_id', nullable: true })
  indicadorId!: number | null;

  @Column({ type: 'date', nullable: true })
  periodo!: string | null;

  @Column({ type: 'varchar', length: 40, nullable: true })
  valor!: string | null;

  @Column({ type: 'varchar', name: 'tipo_periodo', length: 20, nullable: true })
  tipoPeriodo!: string | null;
}
