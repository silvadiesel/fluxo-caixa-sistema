import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useRascunhoPeriodo } from "./useRascunhoPeriodo";

describe("useRascunhoPeriodo", () => {
    it("should start from the applied period", () => {
        const { result } = renderHook(() => useRascunhoPeriodo({ de: "2026-03", ate: "2026-06" }));

        expect(result.current.varios).toBe(true);
        expect(result.current.rascunho).toEqual({ de: "2026-03", ate: "2026-06" });
    });

    it("should keep a range that crosses the year while nothing is changed", () => {
        const { result } = renderHook(() => useRascunhoPeriodo({ de: "2026-11", ate: "2027-02" }));
        expect(result.current.meses).toEqual({ de: 11, ate: 12 });
        expect(result.current.rascunho).toEqual({ de: "2026-11", ate: "2027-02" });

        act(() => result.current.setAno(2027));
        expect(result.current.rascunho).toEqual({ de: "2027-11", ate: "2027-12" });
    });

    it("should build a range from two taps in any order", () => {
        const { result } = renderHook(() => useRascunhoPeriodo({ de: "2026-12", ate: "2026-12" }));

        act(() => result.current.mudarModo(true));
        act(() => result.current.escolherMes(9));
        expect(result.current.escolhendoFinal).toBe(true);
        act(() => result.current.escolherMes(4));

        expect(result.current.rascunho).toEqual({ de: "2026-04", ate: "2026-09" });
        expect(result.current.escolhendoFinal).toBe(false);
    });

    it("should keep only the first month when going back to a single month", () => {
        const { result } = renderHook(() => useRascunhoPeriodo({ de: "2026-03", ate: "2026-06" }));

        act(() => result.current.mudarModo(false));
        expect(result.current.rascunho).toEqual({ de: "2026-03", ate: "2026-03" });
    });

    it("should select the whole year of the draft", () => {
        const { result } = renderHook(() => useRascunhoPeriodo({ de: "2026-05", ate: "2026-05" }));

        act(() => result.current.setAno(2025));
        act(() => result.current.escolherAnoInteiro());

        expect(result.current.rascunho).toEqual({ de: "2025-01", ate: "2025-12" });
        expect(result.current.varios).toBe(true);
    });
});
