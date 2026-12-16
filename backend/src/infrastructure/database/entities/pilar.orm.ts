import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('pilar')
export class PilarOrm {
  @PrimaryGeneratedColumn({ type: 'integer' })
  id!: number;

  @Column({ type: 'varchar', length: 100 })
  descricao!: string;

  @Column({ type: 'smallint' })
  ordem!: number;
}
