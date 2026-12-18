import { describe, expect, it } from "vitest";
import { createReceitaSchema, resumoReceitasQuerySchema } from "./receitaValidator";

const resumo = (dataInicial: string, dataFinal: string) =>
    resumoReceitasQuerySchema.safeParse({ hoje: "2026-12-15", dataInicial, dataFinal });

describe("resumoReceitasQuerySchema", () => {
    it("should accept a period of up to five years", () => {
        expect(resumo("2022-01-01", "2026-12-31").success).toBe(true);
    });

    it("should reject a period longer than five years", () => {
        const resultado = resumo("2021-12-01", "2026-12-31");
        expect(resultado.success).toBe(false);
        expect(resultado.error?.issues[0].path).toEqual(["dataFinal"]);
    });
});

describe("createReceitaSchema", () => {
    const valida = { descricao: "Revisão", categoria: "Serviços", valor: 150, data: "2026-12-15", status: "pendente", usuarioId: 1 };
    const aceita = (mudanca: Record<string, unknown>) => createReceitaSchema.safeParse({ ...valida, ...mudanca }).success;

    it("should accept a valid entry, including Feb 29 of a leap year", () => {
        expect(aceita({})).toBe(true);
        expect(aceita({ data: "2028-02-29" })).toBe(true);
    });

    it.each(["2026-02-30", "2026-02-29", "0099-01-01", "2026-12-15T23:00:00-03:00", "15/12/2026"])(
        "should reject the date %s instead of storing another day",
        (data) => expect(aceita({ data })).toBe(false),
    );

    it.each([0, -5, 0.001, 1e300])("should reject the amount %s", (valor) => expect(aceita({ valor })).toBe(false));

    it("should reject a description or category with only spaces", () => {
        expect(aceita({ descricao: "   " })).toBe(false);
        expect(aceita({ categoria: "   " })).toBe(false);
    });
});
