import type { StatusLancamento } from "@/lib/types/lancamento.types";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";

type LinhaLancamento = Omit<ItemLista, "valor" | "observacoes" | "status"> & {
    valor: number | string;
    status: string;
    observacoes: string | null;
};

export function renderLancamentos(rows: LinhaLancamento[]): ItemLista[] {
    return rows.map(({ id, descricao, categoria, valor, data, status, observacoes }) => ({
        id,
        descricao,
        categoria,
        valor: Number(valor),
        data,
        status: status as StatusLancamento,
        observacoes: observacoes ?? "",
    }));
}
