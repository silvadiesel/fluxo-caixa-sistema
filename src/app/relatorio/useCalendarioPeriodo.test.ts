import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useCalendarioPeriodo } from "./useCalendarioPeriodo";

const montar = () => renderHook(() => useCalendarioPeriodo("2026-11"));

describe("useCalendarioPeriodo", () => {
    it("should ask for the start date first", () => {
        const { result } = montar();
        expect(result.current.texto).toBe("inicial");
        expect(result.current.podeGerar).toBe(false);
        expect(result.current.dias).toBeNull();
    });

    it("should ask for the end date after the first click", () => {
        const { result } = montar();
        act(() => result.current.clicar("2026-12-10"));
        expect(result.current.texto).toBe("final");
        expect(result.current.podeGerar).toBe(false);
    });

    it("should replace the start date when the second click is earlier", () => {
        const { result } = montar();
        act(() => result.current.clicar("2026-12-10"));
        act(() => result.current.clicar("2026-12-05"));
        expect(result.current.inicial).toBe("2026-12-05");
        expect(result.current.final).toBeNull();
    });

    it("should count the selected days once both dates exist", () => {
        const { result } = montar();
        act(() => result.current.clicar("2026-12-05"));
        act(() => result.current.clicar("2026-12-12"));
        expect(result.current.dias).toBe(8);
        expect(result.current.podeGerar).toBe(true);
        expect(result.current.texto).toBe("pronto");
    });

    it("should start over when both dates are already chosen", () => {
        const { result } = montar();
        act(() => result.current.clicar("2026-12-05"));
        act(() => result.current.clicar("2026-12-12"));
        act(() => result.current.clicar("2026-12-20"));
        expect(result.current.inicial).toBe("2026-12-20");
        expect(result.current.final).toBeNull();
        expect(result.current.podeGerar).toBe(false);
    });

    it("should accept a single-day range", () => {
        const { result } = montar();
        act(() => result.current.clicar("2026-12-07"));
        act(() => result.current.clicar("2026-12-07"));
        expect(result.current.dias).toBe(1);
        expect(result.current.podeGerar).toBe(true);
    });

    it("should start on the given month and move by one month", () => {
        const { result } = montar();
        expect(result.current.mesVisivel).toBe("2026-11");
        act(() => result.current.mudarMes(1));
        expect(result.current.mesVisivel).toBe("2026-12");
        act(() => result.current.mudarMes(1));
        expect(result.current.mesVisivel).toBe("2027-01");
        act(() => result.current.mudarMes(-1));
        expect(result.current.mesVisivel).toBe("2026-12");
    });

    it("should clear both dates", () => {
        const { result } = montar();
        act(() => result.current.clicar("2026-12-05"));
        act(() => result.current.clicar("2026-12-12"));
        act(() => result.current.limpar());
        expect(result.current.inicial).toBeNull();
        expect(result.current.final).toBeNull();
        expect(result.current.texto).toBe("inicial");
    });
});
