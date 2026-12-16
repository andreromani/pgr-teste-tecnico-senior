import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('escalonamento')
export class EscalonamentoOrm {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: string;

  @Column({ type: 'bigint', name: 'piap_id', nullable: true })
  piapId!: string | null;

  @Column({ type: 'varchar', name: 'nivel_origem', length: 2, nullable: true })
  nivelOrigem!: string | null;

  @Column({ type: 'varchar', name: 'nivel_destino', length: 2, nullable: true })
  nivelDestino!: string | null;

  @Column({ type: 'bigint', name: 'campo_escalonado_id', nullable: true })
  campoEscalonadoId!: string | null;

  @Column({ type: 'text', nullable: true })
  motivo!: string | null;

  @Column({ type: 'timestamp', name: 'criado_em', nullable: true })
  criadoEm!: Date | null;
}
