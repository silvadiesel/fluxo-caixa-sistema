import { describe, expect, it } from "vitest";
import { diasAte, mesesAnteriores, moeda, moedaInteira, rotuloQuando, variacaoPercentual } from "./resumoUtils";

describe("mesesAnteriores", () => {
    it("atravessa a virada de ano", () => {
        expect(mesesAnteriores("2026-01", 6)).toEqual([
            "2025-08",
            "2025-09",
            "2025-10",
            "2025-11",
            "2025-12",
            "2026-01",
        ]);
    });
});

describe("variacaoPercentual", () => {
    it("devolve a variação em porcentagem", () => {
        expect(variacaoPercentual(112, 100)).toBe(12);
    });

    it("devolve null quando o mês anterior é zero", () => {
        expect(variacaoPercentual(5, 0)).toBeNull();
    });
});

describe("rotuloQuando", () => {
    it("diz Hoje, Ontem ou o dia com o mês abreviado", () => {
        expect(rotuloQuando("2026-12-15", "2026-12-15")).toBe("Hoje");
        expect(rotuloQuando("2026-12-14", "2026-12-15")).toBe("Ontem");
        expect(rotuloQuando("2026-12-12", "2026-12-15")).toBe("12 dez");
    });
});

describe("diasAte", () => {
    it("é negativo para data que já passou", () => {
        expect(diasAte("2026-12-14", "2026-12-15")).toBe(-1);
    });
});

describe("moeda e moedaInteira", () => {
    it("ligam o R$ ao número com espaço não separável, para o valor nunca quebrar de linha", () => {
        expect(moeda(1254989.77)).toBe("R$\u00a01.254.989,77");
        expect(moedaInteira(12400)).toBe("R$\u00a012.400");
    });
});
