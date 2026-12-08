import type { ParteDespesa } from "@/lib/types/dre.types";

type CategoriaLegada = { nome: string; dreGrupo: string | null; dreSubgrupo: string | null };

const normalizar = (nome: string) => nome.toLowerCase().trim();

// Cópia das regras de useCalcDre.ts de antes de a parte vir de categorias.dre_grupo.
// Uma entrada por regra que casa, na ordem do código: a regra antiga não excluía o lançamento
// já somado e podia contá-lo mais de uma vez. [] = caía em "outros" (despesas operacionais).
export function partesLegadas(c: CategoriaLegada): ParteDespesa[] {
    const nome = normalizar(c.nome);
    const subgrupo = (s: string) => c.dreSubgrupo === s;
    const regras: [ParteDespesa, boolean][] = [
        ["IMPOSTO_SOBRE_RECEITA", c.dreGrupo === "IMPOSTO_SOBRE_RECEITA" || nome === "impostos"],
        ["CUSTO_PRODUTO_SERVICO", subgrupo("FORNECEDORES") || nome === normalizar("Fornecedores")],
        ["CUSTO_PRODUTO_SERVICO", subgrupo("SERVICOS_TERCEIROS") || nome === normalizar("Serviço De Terceiro")],
        ["CUSTO_PRODUTO_SERVICO", nome === normalizar("Frete")],
        ["DESPESA_OPERACIONAL", subgrupo("SALARIOS") || nome === normalizar("Salário")],
        ["DESPESA_OPERACIONAL", subgrupo("IMPOSTO_SOBRE_FOLHA") || nome === normalizar("Imposto Sem Salário")],
        ["DESPESA_OPERACIONAL", nome === normalizar("Despesa Com Pessoal")],
        [
            "DESPESA_OPERACIONAL",
            subgrupo("CONTADOR_PROGRAMAS") || nome === normalizar("Contador") || nome === normalizar("Outros"),
        ],
        ["DESPESA_OPERACIONAL", c.nome === "Despesa Água/luz"],
        ["DESPESA_OPERACIONAL", nome === normalizar("Despesa Internet/telefone")],
        ["DESPESA_OPERACIONAL", subgrupo("DESP_OFICINA") || nome === normalizar("Despesa Oficina")],
        ["DESPESA_OPERACIONAL", subgrupo("PRO_LABORE") || nome === normalizar("Pro-labore")],
        ["DESPESA_OPERACIONAL", nome === normalizar("Despesa Pessoal")],
        [
            "DESPESA_FINANCEIRA",
            subgrupo("EMPRESTIMOS") || nome.includes("empréstimo") || nome.includes("emprestimo"),
        ],
        [
            "DESPESA_FINANCEIRA",
            subgrupo("JUROS_TAXAS") || nome.includes("juros") || nome.includes("taxa") || nome.includes("tarifa"),
        ],
    ];
    return regras.filter(([, casa]) => casa).map(([parte]) => parte);
}

export function parteMigrada(c: CategoriaLegada): ParteDespesa {
    return partesLegadas(c)[0] ?? "DESPESA_OPERACIONAL";
}
