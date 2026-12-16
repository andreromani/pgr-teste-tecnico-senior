import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('indicador_valor')
export class IndicadorValorOrm {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: string;

  @Column({ type: 'integer', name: 'planta_id', nullable: true })
  plantaId!: number | null;

  @Column({ type: 'bigint', name: 'reuniao_id', nullable: true })
  reuniaoId!: string | null;

  @Column({ type: 'integer', name: 'indicador_id', nullable: true })
  indicadorId!: number | null;

  @Column({ type: 'date', nullable: true })
  periodo!: string | null;

  @Column({ type: 'double precision', nullable: true })
  real!: number | null;

  @Column({ type: 'double precision', nullable: true })
  acumulado!: number | null;

  @Column({ type: 'varchar', name: 'override_valor', length: 40, nullable: true })
  overrideValor!: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  origem!: string | null;

  @Column({ type: 'jsonb', nullable: true })
  payload!: unknown;
}
