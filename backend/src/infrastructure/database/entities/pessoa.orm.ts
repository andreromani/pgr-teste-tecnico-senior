import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('pessoa')
export class PessoaOrm {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @Column({ type: 'varchar', length: 160 })
  nome!: string;

  @Column({ type: 'varchar', length: 180, nullable: true })
  email!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  cargo!: string | null;

  @Column({ type: 'integer', name: 'planta_id', nullable: true })
  plantaId!: number | null;
}
