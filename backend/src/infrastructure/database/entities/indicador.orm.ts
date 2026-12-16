import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('indicador')
export class IndicadorOrm {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @Column({ type: 'varchar', length: 80 })
  nome!: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  unidade!: string | null;

  @Column({ type: 'double precision', nullable: true })
  meta!: number | null;

  @Column({ type: 'double precision', name: 'limite_verde', nullable: true })
  limiteVerde!: number | null;

  @Column({ type: 'double precision', name: 'limite_amarelo', nullable: true })
  limiteAmarelo!: number | null;

  @Column({ type: 'boolean', nullable: true, default: true })
  ativo!: boolean | null;
}
