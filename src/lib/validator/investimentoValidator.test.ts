import { afterEach, describe, expect, it, vi } from "vitest";
import { createInvestimentoSchema, createValorSchema, updateInvestimentoSchema, updateValorSchema } from "./investimentoValidator";

const valido = { nome: "Cofrinho Nubank", tipo: "cofrinho", valor: 3240, data: "2026-12-16" };

describe("createInvestimentoSchema", () => {
    it("should accept zero as the value, since a piggy bank can be emptied", () => {
        expect(createInvestimentoSchema.safeParse({ ...valido, valor: 0 }).success).toBe(true);
    });

    it("should reject a negative value", () => {
        expect(createInvestimentoSchema.safeParse({ ...valido, valor: -1 }).success).toBe(false);
    });

    it("should round the value to cents", () => {
        expect(createInvestimentoSchema.parse({ ...valido, valor: "10.005" }).valor).toBe(10.01);
    });

    it("should reject a type outside the six types", () => {
        expect(createInvestimentoSchema.safeParse({ ...valido, tipo: "aplicacao" }).success).toBe(false);
    });

    it("should reject a blank name", () => {
        expect(createInvestimentoSchema.safeParse({ ...valido, nome: "   " }).success).toBe(false);
    });
});

describe("update schemas", () => {
    it("should reject an update with nothing to change", () => {
        expect(updateInvestimentoSchema.safeParse({}).success).toBe(false);
        expect(updateValorSchema.safeParse({}).success).toBe(false);
    });
});

describe("future dates", () => {
    afterEach(() => vi.useRealTimers());

    it("should reject a value dated after today, which the total would count but the chart would not", () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-12-19T15:00:00Z"));

        expect(createValorSchema.safeParse({ valor: 10, data: "2026-12-19" }).success).toBe(true);
        expect(createValorSchema.safeParse({ valor: 10, data: "2026-12-21" }).success).toBe(false);
        expect(createInvestimentoSchema.safeParse({ ...valido, data: "2027-01-10" }).success).toBe(false);
        expect(updateValorSchema.safeParse({ data: "2027-01-10" }).success).toBe(false);
    });
});
