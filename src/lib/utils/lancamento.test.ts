import { describe, expect, it } from "vitest";
import { formatarValor, lerValor } from "./lancamento";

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
