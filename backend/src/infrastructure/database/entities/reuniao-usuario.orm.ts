import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('reuniao_usuario')
export class ReuniaoUsuarioOrm {
  @PrimaryColumn({ type: 'bigint', name: 'reuniao_id' })
  reuniaoId!: string;

  @PrimaryColumn({ type: 'integer', name: 'pessoa_id' })
  pessoaId!: number;

  @Column({ type: 'boolean', nullable: true, default: false })
  presente!: boolean | null;

  @Column({ type: 'varchar', length: 60, nullable: true })
  papel!: string | null;
}
