import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('plano_acao')
export class PlanoAcaoOrm {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: string;

  @Column({ type: 'bigint', name: 'reuniao_id', nullable: true })
  reuniaoId!: string | null;

  @Column({ type: 'integer', name: 'planta_id', nullable: true })
  plantaId!: number | null;

  @Column({ type: 'integer', name: 'dono_id', nullable: true })
  donoId!: number | null;

  @Column({ type: 'text', nullable: true })
  descricao!: string | null;

  @Column({ type: 'date', nullable: true })
  prazo!: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  status!: string | null;

  @Column({ type: 'varchar', length: 15, nullable: true })
  semaforo!: string | null;

  @Column({ type: 'boolean', nullable: true, default: false })
  concluido!: boolean | null;
}
