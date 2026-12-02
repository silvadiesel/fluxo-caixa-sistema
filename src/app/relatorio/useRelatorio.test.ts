import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useRelatorio } from "./useRelatorio";

const lancamento = vi.hoisted(() => ({ versao: 0 }));

vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo: vi.fn(), abrirEdicao: vi.fn(), versao: lancamento.versao }),
}));

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" }, isLoading: false }),
}));

vi.mock("@/components/createPDF", () => ({ gerarPDFRelatorio: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const fetchMock = vi.fn<(url: string) => Promise<{ ok: boolean; json(): Promise<unknown> }>>(async () => ({
    ok: true,
    json: async () => ({ data: null }),
}));

beforeEach(() => {
    lancamento.versao = 0;
    fetchMock.mockClear();
    vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("useRelatorio", () => {
    it("should regenerate the current report when versao changes", async () => {
        const { result, rerender } = renderHook(() => useRelatorio());
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
        await waitFor(() => expect(result.current.loading).toBe(false));

        rerender();
        expect(fetchMock).toHaveBeenCalledTimes(1);

        lancamento.versao = 1;
        rerender();
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
        expect(fetchMock.mock.calls[1][0]).toBe(fetchMock.mock.calls[0][0]);
    });

    it("should regenerate a custom period with the same dates when versao changes", async () => {
        const { result, rerender } = renderHook(() => useRelatorio());
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

        act(() => result.current.handlePeriodoChange("personalizado"));
        act(() => result.current.handleConfirmarDatasPersonalizadas("2026-01-01", "2026-03-31"));
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
        await waitFor(() => expect(result.current.loading).toBe(false));

        lancamento.versao = 1;
        rerender();
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
        expect(fetchMock.mock.calls[2][0]).toBe(fetchMock.mock.calls[1][0]);
        expect(fetchMock.mock.calls[2][0]).toContain("dataInicial=2026-01-01");
    });
});
