import { describe, expect, it } from "vitest";
import type { DREDetalhado } from "@/lib/types/relatorio.types";
import {
    cemReais, comparacaoReceita, montarDre, rotuloComparacao, rotuloPeriodo, type ItemDre,
} from "./relatorioUtils";

const dre: DREDetalhado = {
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
};

function rotulos(itens: ItemDre[]): string[] {
    return itens.flatMap((item) =>
        item.tipo === "grupo"
            ? [item.grupo.titulo, ...item.grupo.linhas.map((linha) => linha.rotulo)]
            : [item.linha.rotulo],
    );
}

const grupos = (itens: ItemDre[]) =>
    itens.flatMap((item) => (item.tipo === "grupo" ? [item.grupo] : []));

describe("montarDre", () => {
    it("should list every DRE line in the current order", () => {
        expect(rotulos(montarDre(dre))).toEqual([
            "Receita Bruta", "(-) Imposto", "Receita Líquida",
            "Custo dos serviços", "(-) Fornecedores", "(-) Serviço De Terceiro", "(-) Frete",
            "Lucro Bruto",
            "Despesas operacionais", "(-) Salário", "(-) Imposto Sem Salário", "(-) Despesa Com Pessoal",
            "(-) Contador", "(-) Despesa Água/luz", "(-) Despesa Internet/telefone", "(-) Despesa Oficina",
            "(-) Despesa Pessoal", "(-) Pro-labore", "(-) Seguros", "(-) Combustível",
            "Resultado Operacional",
            "Despesas financeiras", "(-) Empréstimo", "(-) Juros e Taxas",
            "Lucro",
        ]);
    });

    it("should list one line per category of the part and keep the API total", () => {
        const operacionais = grupos(montarDre(dre)).find((grupo) => grupo.id === "operacionais");
        expect(operacionais?.linhas).toHaveLength(11);
        expect(operacionais?.total).toBe(32984);
    });

    it("should use the API total of every group", () => {
        expect(grupos(montarDre(dre)).map((grupo) => grupo.total)).toEqual([21540, 32984, 2161.5]);
    });

    it("should show the gross revenue as a share of the net revenue", () => {
        const [receitaBruta] = montarDre(dre);
        expect(receitaBruta.tipo === "linha" && receitaBruta.linha.percentual).toBeCloseTo(106.4, 1);
    });

    it("should keep lines that are zero", () => {
        const semFrete = {
            ...dre,
            custoServicos: { linhas: [{ categoria: "Frete", total: 0 }], total: 0 },
        };
        expect(rotulos(montarDre(semFrete))).toContain("(-) Frete");
    });

    it("should leave every percentage empty without net revenue", () => {
        const itens = montarDre({ ...dre, receitaLiquida: 0 });
        const percentuais = itens.flatMap((item) =>
            item.tipo === "grupo"
                ? [item.grupo.percentual, ...item.grupo.linhas.map((linha) => linha.percentual)]
                : [item.linha.percentual],
        );
        expect(percentuais.every((percentual) => percentual === null)).toBe(true);
    });

    it("should open service costs and financial expenses on the computer", () => {
        expect(grupos(montarDre(dre)).map((grupo) => grupo.abertoNoComputador)).toEqual([true, false, true]);
    });

    it("should mark the gross revenue and the final profit", () => {
        const itens = montarDre(dre);
        expect(itens[0]).toMatchObject({ tipo: "linha", destaque: "receitaBruta" });
        expect(itens.at(-1)).toMatchObject({ tipo: "total", final: true, linha: { rotulo: "Lucro", valor: 22574.5 } });
    });
});

describe("cemReais", () => {
    it("should split every R$ 100 of gross revenue up to the profit", () => {
        const resultado = cemReais(dre);
        expect(resultado?.fatias.map((fatia) => fatia.nome)).toEqual([
            "Imposto", "Custo dos serviços", "Despesas operacionais", "Despesas financeiras", "Lucro",
        ]);
        const soma = resultado!.fatias.reduce((total, fatia) => total + fatia.valor, 0);
        expect(soma).toBeCloseTo(100, 2);
        expect(resultado?.prejuizo).toBeNull();
    });

    it("should report the loss per R$ 100 without a profit slice", () => {
        const comPrejuizo: DREDetalhado = {
            ...dre,
            receitaBruta: 10000,
            deducoes: { linhas: [{ categoria: "Impostos", total: 600 }], total: 600 },
            receitaLiquida: 9400,
            custoServicos: { linhas: [{ categoria: "Fornecedores", total: 5000 }], total: 5000 },
            lucroBruto: 4400,
            despesasOperacionais: { ...dre.despesasOperacionais, total: 5000 },
            resultadoOperacional: -600,
            despesasFinanceiras: { linhas: [{ categoria: "Empréstimo", total: 400 }], total: 400 },
            lucro: -1000,
        };
        const resultado = cemReais(comPrejuizo);
        expect(resultado?.prejuizo).toBeCloseTo(10, 2);
        expect(resultado?.fatias.map((fatia) => fatia.nome)).not.toContain("Lucro");
    });

    it("should return nothing without gross revenue", () => {
        expect(cemReais({ ...dre, receitaBruta: 0 })).toBeNull();
    });
});

describe("comparacaoReceita", () => {
    it("should show a rise against the previous period", () => {
        expect(comparacaoReceita(112, 100)).toEqual({ direcao: "sobe", percentual: 12 });
    });

    it("should show a drop without the sign", () => {
        expect(comparacaoReceita(88, 100)).toEqual({ direcao: "cai", percentual: 12 });
    });

    it.each([0, -50])("should have no base when the previous net revenue is %s", (anterior) => {
        expect(comparacaoReceita(100, anterior)).toBeNull();
    });
});

describe("rotuloComparacao", () => {
    it("should name the previous month for the current month", () => {
        expect(rotuloComparacao("mes-atual", "2026-11-01")).toBe("contra novembro");
    });

    it("should mention the previous period for other periods", () => {
        expect(rotuloComparacao("ano", "2025-01-01")).toBe("contra o período anterior");
    });
});

describe("rotuloPeriodo", () => {
    it("should show the custom range on the button", () => {
        expect(rotuloPeriodo("personalizado", "2026-12-05", "2026-12-12").botao).toBe("05/12 a 12/12/2026");
    });

    it("should show both years when the custom range crosses the year", () => {
        expect(rotuloPeriodo("personalizado", "2026-12-28", "2027-01-03").botao).toBe("28/12/2026 a 03/01/2027");
    });

    it.each([
        ["mes-atual", "2026-12-01", "2026-12-31", "dezembro de 2026"],
        ["trimestre", "2026-10-01", "2026-12-31", "out a dez de 2026"],
        ["trimestre", "2025-11-01", "2026-01-31", "nov de 2025 a jan de 2026"],
        ["ano", "2026-01-01", "2026-12-31", "ano de 2026"],
        ["personalizado", "2026-12-05", "2026-12-12", "05/12 a 12/12/2026"],
    ] as const)("should describe %s from %s to %s on the phone as %s", (tipo, inicial, final, subtitulo) => {
        expect(rotuloPeriodo(tipo, inicial, final).subtituloCelular).toBe(subtitulo);
    });

    it("should show the period name and dates on the PDF", () => {
        expect(rotuloPeriodo("mes-atual", "2026-12-01", "2026-12-31").pilulaPdf).toBe(
            "Mês atual · 01/12/2026 até 31/12/2026",
        );
    });
});

describe("rotuloPeriodo for the R$ 100 split", () => {
    it("should name the month for the current month and the period otherwise", () => {
        expect(rotuloPeriodo("mes-atual", "2026-12-01", "2026-12-31").deCemReais).toBe("de dezembro");
        expect(rotuloPeriodo("ano", "2026-01-01", "2026-12-31").deCemReais).toBe("do período");
    });
});
