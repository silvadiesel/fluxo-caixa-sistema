export type ApiStatus = "pendente" | "pago" | "cancelado";
export type UiStatus = "Pendente" | "Recebido" | "Cancelado";

export type ReceitaDadosUI = {
    id: number;
    descricao: string;
    categoria: string;
    valor: number;
    data: string;
    status: UiStatus;
    observacoes?: string;
    usuarioId: number;
};

type ApiSuccess<T> = { data: T };
type ApiError = { error: string; issues?: unknown };
export type ApiResponse<T> = ApiSuccess<T> | ApiError;
