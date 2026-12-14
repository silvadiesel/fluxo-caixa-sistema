export type ModeloLancamento = { descricao: string; categoria: string; valor: number };

export type Dica =
    | { tipo: "faltando"; categorias: { categoria: string; modelo: ModeloLancamento; data: string }[] }
    | { tipo: "categoria"; categoria: string; atual: number; anterior: number; variacao: number; diaCorte: number }
    | { tipo: "proporcaoDespesas"; percentual: number; percentualAnterior: number | null }
    | { tipo: "proporcaoReceitas"; percentual: number; faltam: number }
    | { tipo: "maior"; descricao: string; valor: number; data: string };

/** As dicas do mês atual; `mes` no formato "2026-12". */
export type DicasResposta = { mes: string; dicas: Dica[] };
