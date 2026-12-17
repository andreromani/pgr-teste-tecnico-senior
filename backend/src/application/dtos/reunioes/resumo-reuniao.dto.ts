import type { Semaforo } from '../../../domain/indicadores';
import type { ReuniaoListada } from './reuniao-listada.dto';

export interface CabecalhoReuniao extends Pick<ReuniaoListada,
  'id' | 'planta_id' | 'nivel' | 'data_reuniao' | 'dia_semana' | 'inicio' | 'fim' |
  'status' | 'campo_timer_segundos' | 'resumo_texto'> {
  planta: { nome: string; codigo: string } | null;
}

export interface Participante {
  pessoa_id: number;
  nome: string;
  email: string | null;
  cargo: string | null;
  presente: boolean;
  papel: string;
}

export interface PilarReuniao {
  pilar_id: number;
  descricao: string;
  ordem: number;
  timer_segundos: number;
  observacao: string;
}

interface Medicao {
  id: number;
  indicador_id: number;
  nome: string;
  unidade: string;
  periodo: string;
  real: number;
  acumulado: number;
  origem: string;
}

export interface MedicaoRegistrada extends Medicao {
  meta_periodo: string | null;
  meta_padrao: number;
  override_valor: string | null;
  limite_verde: number;
  limite_amarelo: number;
  tem_definicao: boolean;
}

export interface IndicadorResumo extends Medicao {
  meta: number;
  override_valor: number | null;
  valor_efetivo: number;
  semaforo: Semaforo;
}

interface ComentarioPlano {
  texto: string | null;
  criado_em: string;
}

export interface ComentarioReuniao extends ComentarioPlano {
  id: number;
  autor: string;
}

export interface PlanoReuniao {
  id: number;
  dono: { id: number; nome: string; cargo: string | null } | null;
  descricao: string;
  prazo: string;
  status: string;
  semaforo: string;
  concluido: boolean;
  comentarios: ComentarioPlano[];
}

export interface PiapReuniao {
  id: number;
  criado_por_id: number;
  problema: string | null;
  impacto: string | null;
  acao_imediata: string | null;
  top3: boolean;
  go_and_see: boolean;
  suporte_solicitado: boolean;
  status: string | null;
  criado_em: string;
  escalonamentos: {
    id: number;
    nivel_origem: string;
    nivel_destino: string;
    campo_escalonado_id: number | null;
    motivo: string;
  }[];
}

export interface DadosReuniao {
  reuniao: CabecalhoReuniao;
  participantes: Participante[];
  pilares: PilarReuniao[];
  medicoes: MedicaoRegistrada[];
  planos_acao: PlanoReuniao[];
  piaps: PiapReuniao[];
  comentarios: ComentarioReuniao[];
}

export interface ResumoReuniao extends Omit<DadosReuniao, 'medicoes'> {
  tempo_total_pilares_segundos: number;
  indicadores: IndicadorResumo[];
}
