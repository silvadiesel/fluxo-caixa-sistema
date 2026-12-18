export const DRE_GRUPOS = [
  "RECEITA_BRUTA",
  "IMPOSTO_SOBRE_RECEITA",
  "CUSTO_PRODUTO_SERVICO",
  "DESPESA_OPERACIONAL",
  "DESPESA_FINANCEIRA",
  "OUTROS",
] as const;

export type DreGrupo = (typeof DRE_GRUPOS)[number];

export const DRE_SUBGRUPOS = [
  "SIMPLES",
  "ICMS",
  "FORNECEDORES",
  "SERVICOS_TERCEIROS",
  "SALARIOS",
  "DESPESAS_PESSOAIS",
  "IMPOSTO_SOBRE_FOLHA",
  "DESP_OFICINA",
  "CONTADOR_PROGRAMAS",
  "AGUA_LUZ_INTERNET",
  "PRO_LABORE",
  "EMPRESTIMOS",
  "JUROS_TAXAS",
  "OUTROS",
] as const;

export const PARTES_DESPESA = [
  "IMPOSTO_SOBRE_RECEITA",
  "CUSTO_PRODUTO_SERVICO",
  "DESPESA_OPERACIONAL",
  "DESPESA_FINANCEIRA",
] as const;

export type ParteDespesa = (typeof PARTES_DESPESA)[number];

export const ROTULOS_PARTE: Record<ParteDespesa, { titulo: string; detalhe: string }> = {
  IMPOSTO_SOBRE_RECEITA: {
    titulo: "Antes da Receita Líquida",
    detalhe: "junto com o imposto sobre receita",
  },
  CUSTO_PRODUTO_SERVICO: {
    titulo: "Antes do Lucro Bruto",
    detalhe: "junto com o custo dos serviços",
  },
  DESPESA_OPERACIONAL: {
    titulo: "Antes do Resultado Operacional",
    detalhe: "junto com as despesas operacionais",
  },
  DESPESA_FINANCEIRA: {
    titulo: "Antes do Lucro",
    detalhe: "junto com as despesas financeiras",
  },
};

export function parteDaDespesa(
  dreGrupo: DreGrupo | null | undefined
): ParteDespesa {
  return PARTES_DESPESA.find((parte) => parte === dreGrupo) ?? "DESPESA_OPERACIONAL";
}

export type DreSubgrupo = (typeof DRE_SUBGRUPOS)[number];
