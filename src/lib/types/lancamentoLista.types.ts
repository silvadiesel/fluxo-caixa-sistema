import type { StatusLancamento } from "./lancamento.types";
import type { ListMeta } from "./receitaPage.types";

export type OrdemLista = "hoje" | "novas" | "antigas";

export interface TotalQtd {
    valor: number;
    quantidade: number;
}

export interface ItemLista {
    id: number;
    descricao: string;
    categoria: string;
    valor: number;
    data: string;
    status: StatusLancamento;
    observacoes: string;
}

export interface ResumoLancamentos {
    periodo: { total: number; pago: number; pendente: number; quantidade: number; media: number };
    porCategoria: { categoria: string; valor: number; valorAnterior: number }[];
    comparacao: { pago: number; pagoAnterior: number };
    seisMeses: { mes: string; pago: number }[];
    contagem: { todos: number; pago: number; pendente: number };
    atrasadas: TotalQtd & { porMes: { mes: string; quantidade: number }[] };
    proximos7: TotalQtd;
    encontradas: TotalQtd;
    blocos: { hoje: TotalQtd; proximas: TotalQtd; anteriores: TotalQtd };
}

export interface ListaLancamentosResposta {
    data: ItemLista[];
    meta: ListMeta;
    dias: Record<string, TotalQtd>;
}
