import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('comentario')
export class ComentarioOrm {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: string;

  @Column({ type: 'varchar', name: 'entidade_tipo', length: 40, nullable: true })
  entidadeTipo!: string | null;

  @Column({ type: 'bigint', name: 'entidade_id', nullable: true })
  entidadeId!: string | null;

  @Column({ type: 'integer', name: 'pessoa_id', nullable: true })
  pessoaId!: number | null;

  @Column({ type: 'text', nullable: true })
  texto!: string | null;

  @Column({ type: 'timestamp', name: 'criado_em', nullable: true })
  criadoEm!: Date | null;
}
