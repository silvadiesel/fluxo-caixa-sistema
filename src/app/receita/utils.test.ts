import { describe, expect, it } from "vitest";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { parcelaDe } from "@/lib/utils/lancamento";
import {
    agruparLista, compararPeriodos, complementoDoDia, ehAtrasada, linhaDaReceita, textoAtrasadas,
} from "./utils";

const hoje = "2026-12-15";

function receita(data: string, status: ReceitaDadosUI["status"] = "Pendente"): ReceitaDadosUI {
    return { id: Number(data.slice(-2)), data, status, descricao: "Revisão", categoria: "Serviços", valor: 100, usuarioId: 1 };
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
            dias: itens.map((item) => ({ data: item.data, itens: [linhaDaReceita(item, hoje)], total: dias[item.data] })),
        }]);
    });

    it("should mark only pending receivables dated before today as overdue", () => {
        expect(ehAtrasada(receita("2026-12-14"), hoje)).toBe(true);
        expect(ehAtrasada(receita(hoje), hoje)).toBe(false);
        expect(ehAtrasada(receita("2026-12-01", "Recebido"), hoje)).toBe(false);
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
        })).toBe("3 receitas atrasadas · 1 de outubro, 2 de dezembro");
    });

    it("should prepare an overdue installment row with the month it fell behind", () => {
        const linha = linhaDaReceita({ ...receita("2026-10-10"), descricao: "Revisão (2/3)" }, hoje);

        expect(linha).toMatchObject({
            titulo: "Revisão", parcela: "2/3", situacao: "Atrasada", mesDoAtraso: "out", podeReceber: true,
            categoriaComAtraso: "Serviços · atrasada de out",
        });
    });

    it("should leave the month out when the receivable fell behind this month", () => {
        expect(linhaDaReceita(receita("2026-12-14"), hoje)).toMatchObject({
            situacao: "Atrasada", mesDoAtraso: null, categoriaComAtraso: "Serviços · atrasada",
        });
    });

    it.each(["Recebido", "Cancelado"] as const)("should not offer to receive a %s row from the past", (status) => {
        expect(linhaDaReceita(receita("2026-10-10", status), hoje)).toMatchObject({
            situacao: status, mesDoAtraso: null, podeReceber: false, categoriaComAtraso: "Serviços",
        });
    });

    it("should keep the full description when it is only the installment", () => {
        expect(linhaDaReceita({ ...receita(hoje), descricao: "(1/2)" }, hoje).titulo).toBe("(1/2)");
    });

    it("should compare with the previous period and size the bars by the highest month", () => {
        const comparacao = compararPeriodos({
            comparacao: { recebido: 1500, recebidoAnterior: 1000 },
            seisMeses: [{ mes: "2026-11", recebido: 1000 }, { mes: "2026-12", recebido: 2000 }],
        }, "2026-12");

        expect(comparacao).toEqual({
            diferenca: 500,
            variacao: 50,
            barras: [
                { mes: "2026-11", recebido: 1000, altura: 50, atual: false },
                { mes: "2026-12", recebido: 2000, altura: 100, atual: true },
            ],
        });
    });

    it("should not compare when nothing was received in the previous period", () => {
        const comparacao = compararPeriodos({
            comparacao: { recebido: 1500, recebidoAnterior: 0 },
            seisMeses: [{ mes: "2026-12", recebido: 0 }],
        }, "2026-12");

        expect(comparacao).toMatchObject({ diferenca: null, variacao: null });
        expect(comparacao.barras[0].altura).toBe(0);
    });

    it("should describe today and the distance to upcoming and past dates", () => {
        expect(complementoDoDia(hoje, hoje, 5)).toBe("15 dez · 5 receitas");
        expect(complementoDoDia("2026-12-20", hoje, 1)).toBe("em 5 dias");
        expect(complementoDoDia("2026-10-15", "2026-12-03", 1)).toBe("15 out · há 49 dias");
    });
});
