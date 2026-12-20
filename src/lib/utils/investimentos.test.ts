import { describe, expect, it } from "vitest";
import type { Investimento } from "@/lib/types/investimento.types";
import { evolucao, totalAtual, valorAtual, variacao, variacaoDesdeMesAnterior } from "./investimentos";

const cofrinho: Investimento = {
    id: 1, nome: "Cofrinho Nubank", tipo: "cofrinho",
    valores: [
        { id: 3, valor: 3240, data: "2026-12-16" },
        { id: 2, valor: 2900, data: "2026-11-14" },
        { id: 1, valor: 1800, data: "2026-08-05" },
    ],
};
const cdb: Investimento = {
    id: 2, nome: "CDB Inter", tipo: "renda_fixa",
    valores: [
        { id: 5, valor: 8000, data: "2026-09-01" },
        { id: 6, valor: 12500.1, data: "2026-12-10" },
    ],
};

describe("valorAtual", () => {
    it("should be the value with the most recent date, whatever the order", () => {
        expect(valorAtual(cdb)?.valor).toBe(12500.1);
    });

    it("should be null without any value", () => {
        expect(valorAtual({ ...cdb, valores: [] })).toBeNull();
    });
});

describe("variacao", () => {
    it("should compare the current value with the previous one and say since when", () => {
        expect(variacao(cofrinho)).toEqual({ valor: 340, desde: "2026-11-14" });
    });

    it("should be null with a single value", () => {
        expect(variacao({ ...cofrinho, valores: [cofrinho.valores[0]] })).toBeNull();
    });
});

describe("totalAtual", () => {
    it("should add the current value of each investment, in cents", () => {
        expect(totalAtual([cofrinho, cdb])).toBe(15740.1);
    });
});

describe("variacaoDesdeMesAnterior", () => {
    it("should compare today's total with the total at the end of last month", () => {
        // Fim de novembro: cofrinho 2900 + CDB 8000.
        expect(variacaoDesdeMesAnterior([cofrinho, cdb], "2026-12-19")).toBe(4840.1);
    });

    it("should be null when nothing had been written down before this month", () => {
        const novo = { ...cofrinho, valores: [{ id: 9, valor: 100, data: "2026-12-02" }] };
        expect(variacaoDesdeMesAnterior([novo], "2026-12-19")).toBeNull();
    });
});

describe("evolucao", () => {
    it("should give the total at the end of each of the last months, skipping months before the first value", () => {
        expect(evolucao([cofrinho, cdb], "2026-12-19", 6)).toEqual([
            { mes: "2026-08", total: 1800 },
            { mes: "2026-09", total: 9800 },
            { mes: "2026-10", total: 9800 },
            { mes: "2026-11", total: 10900 },
            { mes: "2026-12", total: 15740.1 },
        ]);
    });

    it("should ignore values written down after today", () => {
        const futuro = { ...cofrinho, valores: [{ id: 9, valor: 999, data: "2026-12-25" }, ...cofrinho.valores] };
        expect(evolucao([futuro], "2026-12-19", 1)).toEqual([{ mes: "2026-12", total: 3240 }]);
    });
});
