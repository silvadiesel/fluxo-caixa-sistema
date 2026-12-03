import { describe, expect, it } from "vitest";
import { resumoReceitasQuerySchema } from "./receitaValidator";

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
