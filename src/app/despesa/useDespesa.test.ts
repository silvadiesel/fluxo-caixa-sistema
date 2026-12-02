import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDespesa } from "./useDespesa";

const navegacao = vi.hoisted(() => ({ params: new URLSearchParams() }));

vi.mock("next/navigation", () => ({ useSearchParams: () => navegacao.params }));
vi.mock("@/lib/hooks/useAuth", () => ({ useAuth: () => ({ user: null, isLoading: false }) }));
vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo: vi.fn(), abrirEdicao: vi.fn(), versao: 0 }),
}));

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 15, 10, 0));
    navegacao.params = new URLSearchParams();
});

afterEach(() => {
    vi.useRealTimers();
});

describe("useDespesa filters from the url", () => {
    it("should start with the current month and no filter when the url is empty", () => {
        const { result } = renderHook(() => useDespesa());
        expect(result.current.filtroMes).toBe("12");
        expect(result.current.filtroAno).toBe("2026");
        expect(result.current.busca).toBe("");
        expect(result.current.filtroStatus).toBe("todos");
    });

    it("should start with the filters from the url", () => {
        navegacao.params = new URLSearchParams("mes=todos&ano=2025&texto=bosch&status=pendente");
        const { result } = renderHook(() => useDespesa());
        expect(result.current.filtroMes).toBe("todos");
        expect(result.current.filtroAno).toBe("2025");
        expect(result.current.busca).toBe("bosch");
        expect(result.current.debouncedBusca).toBe("bosch");
        expect(result.current.filtroStatus).toBe("pendente");
    });

    it("should ignore invalid values in the url", () => {
        navegacao.params = new URLSearchParams("mes=13&ano=abc&status=x");
        const { result } = renderHook(() => useDespesa());
        expect(result.current.filtroMes).toBe("12");
        expect(result.current.filtroAno).toBe("2026");
        expect(result.current.filtroStatus).toBe("todos");
    });

    it("should follow the url when it changes with the screen open", () => {
        navegacao.params = new URLSearchParams("mes=12&ano=2026&texto=Internet");
        const { result, rerender } = renderHook(() => useDespesa());
        act(() => result.current.handleCategoriaChange("Energia"));

        navegacao.params = new URLSearchParams("mes=todos&ano=2026&texto=bosch&status=pago");
        rerender();

        expect(result.current.filtroMes).toBe("todos");
        expect(result.current.busca).toBe("bosch");
        expect(result.current.debouncedBusca).toBe("bosch");
        expect(result.current.filtroStatus).toBe("pago");
        expect(result.current.filtroCategoria).toBe("todas");
    });

    it("should keep the filter the person chose while the url stays the same", () => {
        navegacao.params = new URLSearchParams("mes=12&ano=2026&texto=Internet");
        const { result, rerender } = renderHook(() => useDespesa());
        act(() => result.current.handleBuscaChange("luz"));
        rerender();
        expect(result.current.busca).toBe("luz");
    });
});
