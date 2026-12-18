import type { TipoLancamento } from "./lancamento.types";
import type { TotalQtd } from "./lancamentoLista.types";

// Cancelada não entra no calendário; observacoes vazia quando nula.
export interface ContaCalendario {
    id: number;
    tipo: TipoLancamento;
    status: "pendente" | "pago";
    descricao: string;
    categoria: string;
    valor: number;
    data: string;
    observacoes: string;
}

export interface CalendarioResposta {
    contas: ContaCalendario[];
    /** Despesas vencidas e receitas atrasadas de qualquer mês, somadas. */
    atrasadas: TotalQtd;
    totais: {
        vencidas: TotalQtd;
        proximas7Dias: TotalQtd;
        despesasDoMes: TotalQtd;
        aReceberNoMes: TotalQtd & { atrasadas: number };
    };
}

export interface AtrasadasResposta {
    contas: ContaCalendario[];
    total: number;
}
