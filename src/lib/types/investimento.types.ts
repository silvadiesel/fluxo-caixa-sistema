export const TIPOS_INVESTIMENTO = ["cofrinho", "poupanca", "renda_fixa", "acoes_fundos", "previdencia", "outro"] as const;

export type TipoInvestimento = (typeof TIPOS_INVESTIMENTO)[number];

export interface ValorAnotado {
    id: number;
    valor: number;
    /** YYYY-MM-DD */
    data: string;
}

export interface Investimento {
    id: number;
    nome: string;
    tipo: TipoInvestimento;
    /** Do mais recente para o mais antigo. */
    valores: ValorAnotado[];
}

export interface InvestimentosResposta {
    ativo: boolean;
    investimentos: Investimento[];
}
