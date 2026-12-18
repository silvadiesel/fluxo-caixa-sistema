export type PeriodoPreset = "mes-atual" | "trimestre" | "ano" | "personalizado";

export interface Periodo {
  tipo: PeriodoPreset;
  dataInicial: string;
  dataFinal: string;
}

export type LinhaCategoria = { categoria: string; total: number };
export type ParteDre = { linhas: LinhaCategoria[]; total: number };

export interface DREDetalhado {
  receitaBruta: number;
  deducoes: ParteDre;
  receitaLiquida: number;
  custoServicos: ParteDre;
  lucroBruto: number;
  despesasOperacionais: ParteDre;
  resultadoOperacional: number;
  despesasFinanceiras: ParteDre;
  lucro: number;
}

export interface Indicadores {
  margemBruta: number;
  margemOperacional: number;
  margemLiquida: number;
}

export interface EvolucaoMensalItem {
  mes: string;
  ano: string;
  receitas: number;
  despesas: number;
  lucro: number;
}

export interface RelatorioPayload {
  periodo: {
    tipo: PeriodoPreset;
    dataInicial: string;
    dataFinal: string;
  };
  dre: DREDetalhado;
  indicadores: Indicadores;
  evolucaoMensal: EvolucaoMensalItem[];
  comparacao: {
    receitaLiquidaAnterior: number;
    dataInicial: string;
    dataFinal: string;
  };
}
