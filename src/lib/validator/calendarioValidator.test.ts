import { describe, expect, it } from "vitest";
import { calendarioAtrasadasQuerySchema } from "./calendarioValidator";

describe("calendarioAtrasadasQuerySchema", () => {
    it("should accept a limit past 500, so Ver mais keeps working on long lists", () => {
        expect(calendarioAtrasadasQuerySchema.safeParse({ hoje: "2026-12-15", limite: "520" }).success).toBe(true);
    });

    it.each(["0", "-20", "2.5", "abc"])("should reject the limit %s", (limite) => {
        expect(calendarioAtrasadasQuerySchema.safeParse({ hoje: "2026-12-15", limite }).success).toBe(false);
    });
});
