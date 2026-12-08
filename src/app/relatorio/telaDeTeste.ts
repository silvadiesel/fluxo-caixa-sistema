// Dados de exemplo (os do mockup) para os testes das telas de Relatórios; não é importado pela aplicação.
import { vi } from "vitest";
import type { RelatorioPayload } from "@/lib/types/relatorio.types";
import { cemReais, comparacaoReceita, montarDre, rotuloComparacao, rotuloPeriodo } from "./relatorioUtils";
import type { useRelatorio } from "./useRelatorio";

export type TelaRelatorio = ReturnType<typeof useRelatorio>;

export const payloadExemplo: RelatorioPayload = {
    periodo: { tipo: "mes-atual", dataInicial: "2026-12-01", dataFinal: "2026-12-31" },
    dre: {
        receitaBruta: 84320,
        deducoes: { linhas: [{ categoria: "Impostos", total: 5060 }], total: 5060 },
        receitaLiquida: 79260,
        custoServicos: {
            linhas: [
                { categoria: "Fornecedores", total: 19000 }, { categoria: "Serviço De Terceiro", total: 1900 },
                { categoria: "Frete", total: 640 },
            ],
            total: 21540,
        },
        lucroBruto: 57720,
        despesasOperacionais: {
            linhas: [
                { categoria: "Salário", total: 18600 }, { categoria: "Imposto Sem Salário", total: 2720 },
                { categoria: "Despesa Com Pessoal", total: 1250 }, { categoria: "Contador", total: 890 },
                { categoria: "Despesa Água/luz", total: 1394 }, { categoria: "Despesa Internet/telefone", total: 390 },
                { categoria: "Despesa Oficina", total: 1200 }, { categoria: "Despesa Pessoal", total: 1200 },
                { categoria: "Pro-labore", total: 4000 }, { categoria: "Seguros", total: 640 },
                { categoria: "Combustível", total: 700 },
            ],
            total: 32984,
        },
        resultadoOperacional: 24736,
        despesasFinanceiras: {
            linhas: [{ categoria: "Empréstimo", total: 1850 }, { categoria: "Juros e Taxas", total: 311.5 }],
            total: 2161.5,
        },
        lucro: 22574.5,
    },
    indicadores: { margemBruta: 72.83, margemOperacional: 31.21, margemLiquida: 28.48 },
    evolucaoMensal: [
        { mes: "jul", ano: "2026", receitas: 48900, despesas: 42100, lucro: 6800 },
        { mes: "ago", ano: "2026", receitas: 59020, despesas: 57300, lucro: 1720 },
        { mes: "set", ano: "2026", receitas: 43850, despesas: 52280, lucro: -8430 },
        { mes: "out", ano: "2026", receitas: 67450, despesas: 47220, lucro: 20230 },
        { mes: "nov", ano: "2026", receitas: 75280, despesas: 59365.5, lucro: 15914.5 },
        { mes: "dez", ano: "2026", receitas: 84320, despesas: 61745.5, lucro: 22574.5 },
    ],
    comparacao: { receitaLiquidaAnterior: 70768, dataInicial: "2026-11-01", dataFinal: "2026-11-30" },
};

export function telaDeTeste(parcial: Partial<TelaRelatorio> = {}, dados: RelatorioPayload = payloadExemplo): TelaRelatorio {
    const { dre, periodo, comparacao } = dados;
    return {
        estado: "pronto",
        dados,
        itensDre: montarDre(dre),
        cem: cemReais(dre),
        comparacao: {
            variacao: comparacaoReceita(dre.receitaLiquida, comparacao.receitaLiquidaAnterior),
            rotulo: rotuloComparacao(periodo.tipo, comparacao.dataInicial),
            titleDatas: "01/11/2026 a 30/11/2026",
        },
        hoje: "2026-12-15",
        periodo: periodo.tipo,
        rotulos: rotuloPeriodo(periodo.tipo, periodo.dataInicial, periodo.dataFinal),
        escolherPeriodo: vi.fn(),
        calendarioAberto: false,
        setCalendarioAberto: vi.fn(),
        gerarPersonalizado: vi.fn(),
        tentarDeNovo: vi.fn(),
        exportarPdf: vi.fn(),
        animacao: "barras",
        ...parcial,
    };
}
