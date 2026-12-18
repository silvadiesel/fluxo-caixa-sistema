import type {
    ApiStatus,
    UiStatus,
    ReceitaDadosUI,
} from "@/lib/types/receitaModal.types";
import { ReceitaSelect } from "../validator/receitaValidator";

const apiToUiStatus: Record<ApiStatus, UiStatus> = {
    pendente: "Pendente",
    pago: "Recebido",
    cancelado: "Cancelado",
};

export function renderReceita(row: ReceitaSelect): ReceitaDadosUI {
    return {
        id: row.id,
        descricao: row.descricao,
        categoria: row.categoria,
        valor: typeof row.valor === "string" ? Number.parseFloat(row.valor) : Number(row.valor),
        data: row.data,
        status: apiToUiStatus[row.status as ApiStatus],
        observacoes: row.observacoes ?? "",
        usuarioId: row.usuarioId,
    };
}
