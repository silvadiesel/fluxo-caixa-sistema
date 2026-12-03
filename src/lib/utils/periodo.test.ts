import { describe, expect, it } from "vitest";
import { limitesDoPeriodo, mesesDoIntervalo, periodoAnterior } from "./periodo";

describe("mesesDoIntervalo", () => {
    it("should list all months in a range that crosses the year boundary", () => {
        expect(mesesDoIntervalo("2025-11", "2026-02")).toEqual([
            "2025-11", "2025-12", "2026-01", "2026-02",
        ]);
    });
});

describe("periodoAnterior", () => {
    it("should return the previous quarter for January through March", () => {
        expect(periodoAnterior("2026-01", "2026-03")).toEqual({
            de: "2025-10", ate: "2025-12",
        });
    });

    it("should return the previous full year for a full-year period", () => {
        expect(periodoAnterior("2026-01", "2026-12")).toEqual({
            de: "2025-01", ate: "2025-12",
        });
    });

    it("should return November for a period covering only December", () => {
        expect(periodoAnterior("2026-12", "2026-12")).toEqual({
            de: "2026-11", ate: "2026-11",
        });
    });
});

describe("limitesDoPeriodo", () => {
    it("should return inclusive text bounds for the selected months", () => {
        expect(limitesDoPeriodo("2026-01", "2026-03")).toEqual({
            dataInicial: "2026-01-01", dataFinal: "2026-03-31",
        });
    });
});
