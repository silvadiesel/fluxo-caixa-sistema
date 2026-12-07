import type { TipoLancamento } from "./lancamento.types";
import type { TotalQtd } from "./lancamentoLista.types";

// status é sempre "pendente"; observacoes vazia quando nula.
export interface ContaCalendario {
    id: number;
    tipo: TipoLancamento;
    descricao: string;
    categoria: string;
    valor: number;
    data: string;
    observacoes: string;
}

export interface CalendarioResposta {
    contas: ContaCalendario[];
    atrasadas: ContaCalendario[];
    totais: {
        vencidas: TotalQtd;
        proximas7Dias: TotalQtd;
        despesasDoMes: TotalQtd;
        aReceberNoMes: TotalQtd & { atrasadas: number };
    };
}
