import type { ReceitaDadosUI } from "./receitaModal.types";
import type { ListMeta } from "./receitaPage.types";

export type OrdemLista = "hoje" | "novas" | "antigas";

export interface TotalQtd {
    valor: number;
    quantidade: number;
}

export interface ResumoReceitas {
    periodo: { total: number; recebido: number; aReceber: number; quantidade: number; media: number };
    porCategoria: { categoria: string; valor: number }[];
    comparacao: { recebido: number; recebidoAnterior: number };
    seisMeses: { mes: string; recebido: number }[];
    contagem: { todos: number; recebido: number; pendente: number };
    atrasadas: TotalQtd & { porMes: { mes: string; quantidade: number }[] };
    encontradas: TotalQtd;
    blocos: { hoje: TotalQtd; proximas: TotalQtd; anteriores: TotalQtd };
}

export interface ListaReceitasResposta {
    data: ReceitaDadosUI[];
    meta: ListMeta;
    dias: Record<string, TotalQtd>;
}
