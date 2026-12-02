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
    ])("lê %s como %s (ponto é milhar, vírgula é decimal)", (texto, esperado) => {
        expect(lerValor(texto)).toBe(esperado);
    });

    it("devolve NaN para texto vazio", () => {
        expect(lerValor("  ")).toBeNaN();
    });
});
