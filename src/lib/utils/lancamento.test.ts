import { describe, expect, it } from "vitest";
import type { Lancamento } from "@/lib/types/lancamento.types";
import { detalheDoLancamento, formatarValor, lerValor } from "./lancamento";

describe("lerValor", () => {
    it.each([
        ["1.500", 1500],
        ["3.600", 3600],
        ["1.234,56", 1234.56],
        ["12,5", 12.5],
        ["300", 300],
        [formatarValor(1200), 1200],
        ["1.250.000", 1250000],
        ["1.250.000,50", 1250000.5],
    ])("lê %s como %s (ponto é milhar, vírgula é decimal)", (texto, esperado) => {
        expect(lerValor(texto)).toBe(esperado);
    });

    it.each([
        ["45.90", 45.9],
        ["1.5", 1.5],
    ])("lê %s como %s (sem vírgula, ponto com 1 ou 2 dígitos no fim é decimal)", (texto, esperado) => {
        expect(lerValor(texto)).toBe(esperado);
    });

    it("devolve NaN para texto vazio", () => {
        expect(lerValor("  ")).toBeNaN();
    });
});

describe("detalheDoLancamento", () => {
    const receita: Lancamento = {
        id: 7, tipo: "receita", descricao: "Revisão (2/3)", categoria: "Serviços", valor: 4800,
        data: "2026-12-15", status: "pendente", observacoes: null,
    };

    it("should include the short date, category, status and installment number", () => {
        expect(detalheDoLancamento(receita, "2026-12-15")).toBe("15 dez · Serviços · Pendente · parcela 2/3");
    });

    it("should show an overdue receipt as overdue", () => {
        expect(detalheDoLancamento(receita, "2026-12-16")).toBe("15 dez · Serviços · Atrasada · parcela 2/3");
    });

    it.each([
        ["receita", "pago", "Recebido"],
        ["despesa", "pago", "Pago"],
        ["despesa", "pendente", "Vencida"],
        ["receita", "cancelado", "Cancelado"],
    ] as const)("should label a %s with status %s as %s without an installment", (tipo, status, rotulo) => {
        expect(detalheDoLancamento({ ...receita, tipo, status, descricao: "Revisão" }, "2026-12-16"))
            .toBe(`15 dez · Serviços · ${rotulo}`);
    });
});
