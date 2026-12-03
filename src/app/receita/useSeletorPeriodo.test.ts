import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Periodo } from "@/lib/utils/periodo";
import { useSeletorPeriodo } from "./useSeletorPeriodo";

function montar(periodo: Periodo) {
    const onChange = vi.fn();
    const { result } = renderHook(() => useSeletorPeriodo({ periodo, onChange }));
    return { result, onChange };
}

describe("useSeletorPeriodo", () => {
    it("should move to the neighbouring months, crossing the year", () => {
        const { result, onChange } = montar({ de: "2026-12", ate: "2026-12" });

        expect(result.current.setasAtivas).toBe(true);
        act(() => result.current.irParaProximoMes());
        act(() => result.current.irParaMesAnterior());

        expect(onChange.mock.calls).toEqual([[{ de: "2027-01", ate: "2027-01" }], [{ de: "2026-11", ate: "2026-11" }]]);
    });

    it("should turn the arrows off for a range of months", () => {
        expect(montar({ de: "2026-01", ate: "2026-03" }).result.current.setasAtivas).toBe(false);
    });

    it("should apply a range in chronological order even when the end is picked first", () => {
        const { result, onChange } = montar({ de: "2026-12", ate: "2026-12" });

        act(() => result.current.mudarAberto(true));
        act(() => result.current.alternarModo());
        act(() => result.current.escolherMes("2026-08"));
        expect(result.current.selecao).toEqual({ de: "2026-08", ate: "2026-08" });
        act(() => result.current.escolherMes("2026-03"));

        expect(onChange).toHaveBeenCalledWith({ de: "2026-03", ate: "2026-08" });
        expect(result.current.aberto).toBe(false);
    });

    it("should not let the range go beyond five years from the first month", () => {
        const { result, onChange } = montar({ de: "2026-12", ate: "2026-12" });

        act(() => result.current.alternarModo());
        act(() => result.current.escolherMes("2020-01"));
        expect(result.current.foraDoLimite("2024-12")).toBe(false);
        expect(result.current.foraDoLimite("2025-01")).toBe(true);
        expect(result.current.foraDoLimite("2015-02")).toBe(false);
        expect(result.current.foraDoLimite("2015-01")).toBe(true);

        act(() => result.current.escolherMes("2026-12"));
        expect(onChange).not.toHaveBeenCalled();
        act(() => result.current.escolherMes("2024-12"));
        expect(onChange).toHaveBeenCalledWith({ de: "2020-01", ate: "2024-12" });
    });

    it("should apply the whole year shown in the picker", () => {
        const { result, onChange } = montar({ de: "2026-12", ate: "2026-12" });

        act(() => result.current.setAno(2025));
        act(() => result.current.escolherAno());

        expect(onChange).toHaveBeenCalledWith({ de: "2025-01", ate: "2025-12" });
    });
});
