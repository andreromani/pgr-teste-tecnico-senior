import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('planta')
export class PlantaOrm {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @Column({ type: 'varchar', length: 120 })
  nome!: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  codigo!: string;

  @Column({ type: 'boolean', nullable: true, default: true })
  ativa!: boolean | null;
}
