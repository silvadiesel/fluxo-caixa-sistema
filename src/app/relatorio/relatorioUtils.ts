import type { DREDetalhado, PeriodoPreset } from "@/lib/types/relatorio.types";
import { formatDateBR } from "@/lib/utils/dateUtils";
import { mesCurto, nomeDoMes, variacaoPercentual } from "@/lib/utils/resumoUtils";

/** `percentual` sobre a receita líquida; `null` quando ela é zero ou negativa. */
export type LinhaDre = { rotulo: string; valor: number; percentual: number | null };

export type GrupoDre = {
    id: "custo" | "operacionais" | "financeiras";
    titulo: string;
    linhas: LinhaDre[];
    total: number;
    percentual: number | null;
    abertoNoComputador: boolean;
};

export type ItemDre =
    | { tipo: "linha"; linha: LinhaDre; destaque?: "receitaBruta" }
    | { tipo: "total"; linha: LinhaDre; final?: boolean }
    | { tipo: "grupo"; grupo: GrupoDre };

export function montarDre(dre: DREDetalhado): ItemDre[] {
    const percentual = (valor: number) =>
        dre.receitaLiquida > 0 ? (valor / dre.receitaLiquida) * 100 : null;
    const linha = (rotulo: string, valor: number): LinhaDre => ({ rotulo, valor, percentual: percentual(valor) });
    const total = (rotulo: string, valor: number, final?: boolean): ItemDre =>
        ({ tipo: "total", linha: linha(rotulo, valor), ...(final && { final }) });
    const grupo = (
        id: GrupoDre["id"], titulo: string, linhas: [string, number][], valor: number, abertoNoComputador: boolean,
    ): ItemDre => ({
        tipo: "grupo",
        grupo: {
            id, titulo, abertoNoComputador,
            linhas: linhas.map(([rotulo, v]) => linha(`(-) ${rotulo}`, v)),
            total: valor,
            percentual: percentual(valor),
        },
    });

    const { custoServicos: custo, despesasOperacionais: op, despesasFinanceiras: fin } = dre;
    return [
        { tipo: "linha", linha: linha("Receita Bruta", dre.receitaBruta), destaque: "receitaBruta" },
        { tipo: "linha", linha: linha("(-) Imposto", dre.deducoes.imposto) },
        total("Receita Líquida", dre.receitaLiquida),
        grupo("custo", "Custo dos serviços", [
            ["Fornecedores", custo.fornecedores],
            ["Serviços de Terceiros", custo.servicosTerceiros],
            ["Fretes", custo.fretes],
        ], custo.total, true),
        total("Lucro Bruto", dre.lucroBruto),
        grupo("operacionais", "Despesas operacionais", [
            ["Salários", op.salarios],
            ["Imposto s/ Salários", op.impostoSalarios],
            ["Despesas com Pessoal", op.despesasPessoal],
            ["Contador e Outros", op.contadorOutros],
            ["Água e Luz", op.aguaLuz],
            ["Internet e Telefone", op.internetTelefone],
            ["Despesas Oficina", op.despesasOficina],
            ["Despesas Pessoais", op.despesasPessoais],
            ["Pró-labore", op.proLabore],
            ...op.outros.map(({ categoria, total }): [string, number] => [categoria, total]),
        ], op.total, false),
        total("Resultado Operacional", dre.resultadoOperacional),
        grupo("financeiras", "Despesas financeiras", [
            ["Empréstimos", fin.emprestimos],
            ["Juros/Taxas Bancárias", fin.jurosTaxas],
        ], fin.total, true),
        total("Lucro", dre.lucro, true),
    ];
}

export type FatiaCem = { nome: string; valor: number; classe: string };

/** Quanto de cada R$ 100 de receita bruta foi para cada parte; `null` sem receita bruta. */
export function cemReais(dre: DREDetalhado): { fatias: FatiaCem[]; prejuizo: number | null } | null {
    if (dre.receitaBruta <= 0) return null;
    const porCem = (valor: number) => (valor / dre.receitaBruta) * 100;
    const fatias: FatiaCem[] = [
        { nome: "Imposto", valor: porCem(dre.deducoes.imposto), classe: "bg-pendente" },
        { nome: "Custo dos serviços", valor: porCem(dre.custoServicos.total), classe: "bg-coral" },
        { nome: "Despesas operacionais", valor: porCem(dre.despesasOperacionais.total), classe: "bg-coral-forte" },
        { nome: "Despesas financeiras", valor: porCem(dre.despesasFinanceiras.total), classe: "bg-divisoria" },
    ];
    if (dre.lucro < 0) return { fatias, prejuizo: porCem(-dre.lucro) };
    return { fatias: [...fatias, { nome: "Lucro", valor: porCem(dre.lucro), classe: "bg-lima-forte" }], prejuizo: null };
}

/** `percentual` vem sem sinal; a direção diz se subiu ou caiu. `null` quando não há base (anterior <= 0). */
export function comparacaoReceita(
    atual: number,
    anterior: number,
): { direcao: "sobe" | "cai" | "igual"; percentual: number } | null {
    if (anterior <= 0) return null;
    const variacao = variacaoPercentual(atual, anterior) ?? 0;
    return { direcao: variacao > 0 ? "sobe" : variacao < 0 ? "cai" : "igual", percentual: Math.abs(variacao) };
}

export function rotuloComparacao(tipo: PeriodoPreset, dataInicialAnterior: string): string {
    return tipo === "mes-atual" ? `contra ${nomeDoMes(dataInicialAnterior)}` : "contra o período anterior";
}

const NOME_DO_PERIODO: Record<PeriodoPreset, string> = {
    "mes-atual": "Mês atual",
    trimestre: "Trimestre (3 meses)",
    ano: "Ano atual",
    personalizado: "Período personalizado",
};

/** "05/12 a 12/12/2026", com o ano nas duas datas quando o intervalo atravessa o ano. */
function intervaloCurto(dataInicial: string, dataFinal: string): string {
    const inicio = formatDateBR(dataInicial);
    const mesmoAno = dataInicial.slice(0, 4) === dataFinal.slice(0, 4);
    return `${mesmoAno ? inicio.slice(0, 5) : inicio} a ${formatDateBR(dataFinal)}`;
}

function subtituloDoCelular(tipo: PeriodoPreset, dataInicial: string, dataFinal: string): string {
    const anoInicial = dataInicial.slice(0, 4);
    const anoFinal = dataFinal.slice(0, 4);
    if (tipo === "mes-atual") return `${nomeDoMes(dataInicial)} de ${anoInicial}`;
    if (tipo === "ano") return `ano de ${anoInicial}`;
    if (tipo === "personalizado") return intervaloCurto(dataInicial, dataFinal);
    return anoInicial === anoFinal
        ? `${mesCurto(dataInicial)} a ${mesCurto(dataFinal)} de ${anoFinal}`
        : `${mesCurto(dataInicial)} de ${anoInicial} a ${mesCurto(dataFinal)} de ${anoFinal}`;
}

export function rotuloPeriodo(
    tipo: PeriodoPreset,
    dataInicial: string,
    dataFinal: string,
): { botao: string; subtituloCelular: string; pilulaPdf: string } {
    return {
        botao: tipo === "personalizado" ? intervaloCurto(dataInicial, dataFinal) : NOME_DO_PERIODO[tipo],
        subtituloCelular: subtituloDoCelular(tipo, dataInicial, dataFinal),
        pilulaPdf: `${NOME_DO_PERIODO[tipo]} · ${formatDateBR(dataInicial)} até ${formatDateBR(dataFinal)}`,
    };
}
