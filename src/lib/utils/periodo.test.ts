import { describe, expect, it } from "vitest";
import { mesesAnteriores } from "./resumoUtils";
import {
    ehUmMes, limitesDoPeriodo, mesVizinho, mesesDoIntervalo, periodoAnterior,
    periodoAnteriorDoRelatorio, periodoDaUrl, tituloPeriodo, tituloPeriodoCurto,
} from "./periodo";

describe("period titles", () => {
    it.each([
        ["2026-12", "2026-12", "Dezembro 2026"],
        ["2026-01", "2026-03", "Jan – Mar 2026"],
        ["2025-11", "2026-02", "Nov 2025 – Fev 2026"],
        ["2026-01", "2026-12", "Ano de 2026"],
    ])("should show %s through %s as %s", (de, ate, titulo) => {
        expect(tituloPeriodo({ de, ate })).toBe(titulo);
        expect(tituloPeriodoCurto({ de, ate })).toBe(titulo === "Ano de 2026" ? "2026 inteiro" : titulo);
    });
});

describe("period navigation", () => {
    it("should move to the next year after December", () => {
        expect(mesVizinho({ de: "2026-12", ate: "2026-12" }, 1)).toEqual({
            de: "2027-01", ate: "2027-01",
        });
    });

    it("should move to the previous year before January", () => {
        expect(mesVizinho({ de: "2026-01", ate: "2026-01" }, -1)).toEqual({
            de: "2025-12", ate: "2025-12",
        });
    });

    it("should keep a multi-month period when stepping by one month", () => {
        const periodo = { de: "2026-01", ate: "2026-03" };
        expect(ehUmMes(periodo)).toBe(false);
        expect(ehUmMes({ de: "2026-01", ate: "2026-01" })).toBe(true);
        expect(mesVizinho(periodo, 1)).toEqual(periodo);
    });
});

describe("periodoDaUrl", () => {
    it.each([
        [{}, "2026-12", "2026-12"],
        [{ mes: "3", ano: "2025" }, "2025-03", "2025-03"],
        [{ mes: "todos", ano: "2026" }, "2026-01", "2026-12"],
        [{ mes: "3", ano: "2026", ate: "2026-05" }, "2026-03", "2026-05"],
        [{ mes: "11", ano: "2025", ate: "2026-02" }, "2025-11", "2026-02"],
        [{ mes: "3", ano: "2026", ate: "2026-02" }, "2026-03", "2026-03"],
        [{ mes: "1", ano: "2020", ate: "2026-12" }, "2020-01", "2024-12"],
    ] as const)("should resolve %j to %s through %s", (filtros, de, ate) => {
        expect(periodoDaUrl(filtros, "2026-12-15")).toEqual({ de, ate });
    });
});

describe("mesesDoIntervalo", () => {
    it("should show September through February for the six-month comparison ending in February", () => {
        expect(mesesAnteriores("2026-02", 6)).toEqual([
            "2025-09", "2025-10", "2025-11", "2025-12", "2026-01", "2026-02",
        ]);
    });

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

    it("should end on the last real day of the final month", () => {
        expect(limitesDoPeriodo("2026-11", "2026-11").dataFinal).toBe("2026-11-30");
        expect(limitesDoPeriodo("2026-01", "2026-02").dataFinal).toBe("2026-02-28");
        expect(limitesDoPeriodo("2028-02", "2028-02").dataFinal).toBe("2028-02-29");
    });
});

describe("periodoAnteriorDoRelatorio", () => {
    it.each([
        ["2026-12-01", "2026-12-31", "2026-11-01", "2026-11-30"],
        ["2026-03-01", "2026-03-31", "2026-02-01", "2026-02-28"],
        ["2026-10-01", "2026-12-31", "2026-07-01", "2026-09-30"],
        ["2026-01-01", "2026-12-31", "2025-01-01", "2025-12-31"],
        ["2026-12-05", "2026-12-12", "2026-11-27", "2026-12-04"],
        ["2026-12-28", "2027-01-03", "2026-12-21", "2026-12-27"],
        ["2026-12-07", "2026-12-07", "2026-12-06", "2026-12-06"],
    ])("should compare %s through %s with %s through %s", (inicial, final, dataInicial, dataFinal) => {
        expect(periodoAnteriorDoRelatorio(inicial, final)).toEqual({ dataInicial, dataFinal });
    });
});
