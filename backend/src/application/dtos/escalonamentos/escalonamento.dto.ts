export interface ListarEscalonamentosInput {
  nivelOrigem?: string;
  nivelDestino?: string;
}

export interface EscalonamentoListadoDto {
  id: number;
  piap_id: number;
  nivel_origem: string;
  nivel_destino: string;
  campo_escalonado_id: number | null;
  escalonamento_anterior: {
    id: number;
    nivel_origem: string | null;
    nivel_destino: string | null;
  } | null;
  motivo: string;
  criado_em: string;
  piap_resumo: {
    problema: string | null;
    status: string | null;
    planta_id: number;
  } | null;
}
