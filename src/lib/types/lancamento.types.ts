export type TipoLancamento = "receita" | "despesa";

export type StatusLancamento = "pago" | "pendente" | "cancelado";

export interface Lancamento {
    id: number;
    tipo: TipoLancamento;
    descricao: string;
    categoria: string;
    valor: number;
    data: string;
    status: StatusLancamento;
    observacoes: string | null;
}

export type ApiResponse<T> = { data: T } | { error: string; issues?: unknown };
