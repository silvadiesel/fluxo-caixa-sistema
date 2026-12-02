import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useReceita } from "./useReceita";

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

describe("useReceita filters from the url", () => {
    it("should start with the filters from the url, with status shown as the screen names it", () => {
        navegacao.params = new URLSearchParams("mes=12&ano=2026&texto=Revisão&status=pendente");
        const { result } = renderHook(() => useReceita());
        expect(result.current.filtroMes).toBe("12");
        expect(result.current.filtroAno).toBe("2026");
        expect(result.current.busca).toBe("Revisão");
        expect(result.current.filtroStatus).toBe("Pendente");
    });

    it("should show status pago as Recebido", () => {
        navegacao.params = new URLSearchParams("status=pago");
        const { result } = renderHook(() => useReceita());
        expect(result.current.filtroStatus).toBe("Recebido");
    });

    it("should follow the url when it changes with the screen open", () => {
        navegacao.params = new URLSearchParams("mes=12&ano=2026&texto=Internet");
        const { result, rerender } = renderHook(() => useReceita());

        navegacao.params = new URLSearchParams("mes=3&ano=2025&status=cancelado");
        rerender();

        expect(result.current.filtroMes).toBe("3");
        expect(result.current.filtroAno).toBe("2025");
        expect(result.current.busca).toBe("");
        expect(result.current.debouncedBusca).toBe("");
        expect(result.current.filtroStatus).toBe("Cancelado");
    });

    it("should keep the filter the person chose while the url stays the same", () => {
        navegacao.params = new URLSearchParams("mes=12&ano=2026&texto=Internet&status=pendente");
        const { result, rerender } = renderHook(() => useReceita());
        act(() => {
            result.current.handleBuscaChange("luz");
            result.current.handleStatusChange("Recebido");
        });
        rerender();
        expect(result.current.busca).toBe("luz");
        expect(result.current.filtroStatus).toBe("Recebido");
    });
});
