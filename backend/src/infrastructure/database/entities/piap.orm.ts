import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('piap')
export class PiapOrm {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: string;

  @Column({ type: 'integer', name: 'planta_id', nullable: true })
  plantaId!: number | null;

  @Column({ type: 'bigint', name: 'reuniao_id', nullable: true })
  reuniaoId!: string | null;

  @Column({ type: 'integer', name: 'criado_por', nullable: true })
  criadoPor!: number | null;

  @Column({ type: 'text', nullable: true })
  problema!: string | null;

  @Column({ type: 'text', nullable: true })
  impacto!: string | null;

  @Column({ type: 'text', name: 'acao_imediata', nullable: true })
  acaoImediata!: string | null;

  @Column({ type: 'boolean', nullable: true, default: false })
  top3!: boolean | null;

  @Column({ type: 'boolean', name: 'go_and_see', nullable: true, default: false })
  goAndSee!: boolean | null;

  @Column({ type: 'boolean', name: 'suporte_solicitado', nullable: true, default: false })
  suporteSolicitado!: boolean | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  status!: string | null;

  @Column({ type: 'timestamp', name: 'criado_em', nullable: true })
  criadoEm!: Date | null;
}
