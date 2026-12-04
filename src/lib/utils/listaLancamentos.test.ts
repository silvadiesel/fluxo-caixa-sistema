import { describe, expect, it } from "vitest";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { parcelaDe } from "@/lib/utils/lancamento";
import {
    agruparLista, categoriasDoCartao, compararPeriodos, complementoDoDia, ehAtrasada, linhaDoLancamento, textoAtrasadas, variacaoCategoria,
} from "./listaLancamentos";

const hoje = "2026-12-15";
const nomesReceita: [string, string] = ["receita", "receitas"];
const atrasoReceita: [string, string] = ["atrasada", "atrasadas"];
const nomesDespesa: [string, string] = ["despesa", "despesas"];

function receita(data: string, status: ItemLista["status"] = "pendente"): ItemLista {
    return { id: Number(data.slice(-2)), data, status, descricao: "Revisão", categoria: "Serviços", valor: 100, observacoes: "" };
}

describe("receita list", () => {
    it("should group today, upcoming and past dates with the daily subtotal from the API", () => {
        const itens = ["15", "18", "20", "10"].map((dia) => receita(`2026-12-${dia}`));
        const dias = {
            "2026-12-15": { valor: 300, quantidade: 3 },
            "2026-12-18": { valor: 100, quantidade: 1 },
            "2026-12-20": { valor: 100, quantidade: 1 },
            "2026-12-10": { valor: 100, quantidade: 1 },
        };
        const grupos = agruparLista(itens, dias, hoje, "hoje");

        expect(grupos.map(({ bloco, dias }) => [bloco, dias.map(({ data }) => data)])).toEqual([
            ["hoje", ["2026-12-15"]],
            ["proximas", ["2026-12-18", "2026-12-20"]],
            ["anteriores", ["2026-12-10"]],
        ]);
        expect(grupos[0].dias[0].total).toEqual({ valor: 300, quantidade: 3 });
    });

    it("should keep a single chronological sequence when sorting by oldest first", () => {
        const itens = ["10", "15", "18"].map((dia) => receita(`2026-12-${dia}`));
        const dias = Object.fromEntries(itens.map(({ data }) => [data, { valor: 100, quantidade: 1 }]));

        expect(agruparLista(itens, dias, hoje, "antigas")).toEqual([{
            bloco: null,
            dias: itens.map((item) => ({ data: item.data, itens: [linhaDoLancamento(item, hoje)], total: dias[item.data] })),
        }]);
    });

    it("should mark only pending receivables dated before today as overdue", () => {
        expect(ehAtrasada(receita("2026-12-14"), hoje)).toBe(true);
        expect(ehAtrasada(receita(hoje), hoje)).toBe(false);
        expect(ehAtrasada(receita("2026-12-01", "pago"), hoje)).toBe(false);
    });

    it("should show the installment number only when the description ends with one", () => {
        expect(parcelaDe("Revisão (2/3)")).toBe("2/3");
        expect(parcelaDe("Revisão")).toBeNull();
    });

    it("should show the overdue count and the breakdown by month", () => {
        expect(textoAtrasadas({
            quantidade: 3,
            valor: 5600,
            porMes: [{ mes: "2026-10", quantidade: 1 }, { mes: "2026-12", quantidade: 2 }],
        }, nomesReceita, atrasoReceita)).toBe("3 receitas atrasadas · 1 de outubro, 2 de dezembro");
    });

    it("should show overdue expenses with the count and month", () => {
        expect(textoAtrasadas({
            quantidade: 2,
            valor: 300,
            porMes: [{ mes: "2026-11", quantidade: 2 }],
        }, nomesDespesa, ["vencida", "vencidas"])).toBe("2 despesas vencidas · 2 de novembro");
    });

    it("should prepare an overdue installment row with the month it fell behind", () => {
        const linha = linhaDoLancamento({ ...receita("2026-10-10"), descricao: "Revisão (2/3)" }, hoje);

        expect(linha).toMatchObject({
            titulo: "Revisão", parcela: "2/3", atrasada: true, mesDoAtraso: "out", podeBaixar: true,
        });
    });

    it("should leave the month out when the receivable fell behind this month", () => {
        expect(linhaDoLancamento(receita("2026-12-14"), hoje)).toMatchObject({
            atrasada: true, mesDoAtraso: null,
        });
    });

    it.each(["pago", "cancelado"] as const)("should not offer to receive a %s row from the past", (status) => {
        expect(linhaDoLancamento(receita("2026-10-10", status), hoje)).toMatchObject({
            item: { status }, atrasada: false, mesDoAtraso: null, podeBaixar: false,
        });
    });

    it("should keep the full description when it is only the installment", () => {
        expect(linhaDoLancamento({ ...receita(hoje), descricao: "(1/2)" }, hoje).titulo).toBe("(1/2)");
    });

    it("should compare with the previous period and size the bars by the highest month", () => {
        const comparacao = compararPeriodos({
            comparacao: { pago: 1500, pagoAnterior: 1000 },
            seisMeses: [{ mes: "2026-11", pago: 1000 }, { mes: "2026-12", pago: 2000 }],
        }, "2026-12");

        expect(comparacao).toEqual({
            diferenca: 500,
            variacao: 50,
            barras: [
                { mes: "2026-11", pago: 1000, altura: 50, atual: false },
                { mes: "2026-12", pago: 2000, altura: 100, atual: true },
            ],
        });
    });

    it("should not compare when nothing was received in the previous period", () => {
        const comparacao = compararPeriodos({
            comparacao: { pago: 1500, pagoAnterior: 0 },
            seisMeses: [{ mes: "2026-12", pago: 0 }],
        }, "2026-12");

        expect(comparacao).toMatchObject({ diferenca: null, variacao: null });
        expect(comparacao.barras[0].altura).toBe(0);
    });

    it("should describe today and the distance to upcoming and past dates", () => {
        expect(complementoDoDia(hoje, hoje, 5, nomesReceita)).toBe("15 dez · 5 receitas");
        expect(complementoDoDia("2026-12-20", hoje, 1, nomesReceita)).toBe("em 5 dias");
        expect(complementoDoDia("2026-10-15", "2026-12-03", 1, nomesReceita)).toBe("15 out · há 49 dias");
    });

    it("should describe a single expense due today", () => {
        expect(complementoDoDia(hoje, hoje, 1, nomesDespesa)).toBe("15 dez · 1 despesa");
    });
});

describe("category variation", () => {
    it.each([
        [118, 100, { direcao: "sobe", percentual: 18 }],
        [97, 100, { direcao: "cai", percentual: 3 }],
        [100.4, 100, { direcao: "igual", percentual: 0 }],
        [50, 0, null],
    ])("should compare the category total %i to the previous total %i", (valor, anterior, esperado) => {
        expect(variacaoCategoria(valor, anterior)).toEqual(esperado);
    });
});

describe("category card", () => {
    it("should keep the five largest categories with the bar width and the variation", () => {
        const porCategoria = ["Peças", "Salários", "Aluguel", "Combustível", "Energia", "Fretes", "Outros"]
            .map((categoria, i) => ({ categoria, valor: 8000 - i * 1000, valorAnterior: i === 0 ? 4000 : 0 }));

        const categorias = categoriasDoCartao(porCategoria);

        expect(categorias.map(({ categoria }) => categoria)).toEqual(["Peças", "Salários", "Aluguel", "Combustível", "Energia"]);
        expect(categorias.map(({ largura }) => largura)).toEqual([100, 87.5, 75, 62.5, 50]);
        expect(categorias[0].variacao).toEqual({ direcao: "sobe", percentual: 100 });
        expect(categorias[1].variacao).toBeNull();
    });

    it("should leave the bars empty when every category is zero", () => {
        expect(categoriasDoCartao([{ categoria: "Peças", valor: 0, valorAnterior: 0 }])[0].largura).toBe(0);
    });
});
