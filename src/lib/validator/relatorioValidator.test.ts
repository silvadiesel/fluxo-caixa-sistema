import { describe, expect, it } from "vitest";
import { relatorioQuerySchema } from "./relatorioValidator";

const aceita = (dataInicial: string, dataFinal: string) => relatorioQuerySchema.safeParse({ dataInicial, dataFinal }).success;

describe("relatorioQuerySchema", () => {
    it("should accept a valid period", () => {
        expect(aceita("2026-12-01", "2026-12-31")).toBe(true);
    });

    it.each([["abc", "2026-12-31"], ["2026-12-01", "xyz"], ["2026-02-30", "2026-03-31"]])(
        "should reject the invalid date in %s to %s",
        (dataInicial, dataFinal) => expect(aceita(dataInicial, dataFinal)).toBe(false),
    );

    it("should reject an end date before the start date", () => {
        expect(aceita("2026-12-31", "2026-12-01")).toBe(false);
    });
});
