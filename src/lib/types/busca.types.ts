import type { ItemResumo } from "@/lib/types/resumo.types";

export interface ResultadoBusca {
    despesas: { itens: ItemResumo[]; total: number };
    receitas: { itens: ItemResumo[]; total: number };
    ultimos: ItemResumo[];
}
