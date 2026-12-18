import type { StatusLancamento, TipoLancamento } from "@/lib/types/lancamento.types";

export interface ItemResumo {
    id: number;
    tipo: TipoLancamento;
    descricao: string;
    categoria: string;
    valor: number;
    data: string;
    status: StatusLancamento;
}

export interface TotaisDoMes {
    pago: number;
    quantidadePagos: number;
    pendente: number;
    total: number;
}

export interface Pendentes {
    valor: number;
    quantidade: number;
    emAtraso: number;
}

export interface ResumoTelaInicial {
    mes: string;
    entradas: TotaisDoMes;
    saidas: TotaisDoMes;
    maiorImpacto: { categoria: string; valor: number } | null;
    aReceber: Pendentes;
    aPagar: Pendentes;
    mesAnterior: { entradas: number; saidas: number };
    proximosVencimentos: ItemResumo[];
    ultimasReceitas: ItemResumo[];
    ultimasDespesas: ItemResumo[];
    ultimasAtividades: ItemResumo[];
    seisMeses: { mes: string; entradas: number; saidas: number }[];
}
