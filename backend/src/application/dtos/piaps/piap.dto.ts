export interface ListarPiapsInput {
  status?: string;
  top3?: boolean;
}

export interface PiapDto {
  id: number;
  planta_id: number;
  reuniao_id: number;
  criado_por: { id: number; nome: string | null; cargo: string | null } | null;
  problema: string;
  impacto: string;
  acao_imediata: string;
  top3: boolean;
  go_and_see: boolean;
  suporte_solicitado: boolean;
  status: string;
  criado_em: string;
}

export interface EscalonamentoPiapDto {
  id: number;
  nivel_origem: string;
  nivel_destino: string;
  campo_escalonado_id: number | null;
  motivo: string;
  criado_em: string;
}

export interface ComentarioPiapDto {
  id: number;
  autor: string;
  texto: string | null;
  criado_em: string;
}

export interface PiapListadoDto extends PiapDto {
  escalonamentos: EscalonamentoPiapDto[];
  comentarios: ComentarioPiapDto[];
}

export type PorPiap<T> = T & { piap_id: number };
