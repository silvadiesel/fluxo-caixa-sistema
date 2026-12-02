import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCalendario } from "./useCalendario";

const lancamento = vi.hoisted(() => ({ versao: 0 }));

vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo: vi.fn(), abrirEdicao: vi.fn(), versao: lancamento.versao }),
}));

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" }, isLoading: false }),
}));

const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ data: [] }) }));

beforeEach(() => {
    lancamento.versao = 0;
    fetchMock.mockClear();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe("useCalendario", () => {
    it("should fetch again when a lancamento is saved elsewhere (versao changes)", async () => {
        const { result, rerender } = renderHook(() => useCalendario());
        await waitFor(() => expect(result.current.loading).toBe(false));
        const chamadasNaMontagem = fetchMock.mock.calls.length;
        expect(chamadasNaMontagem).toBeGreaterThan(0);

        rerender();
        expect(fetchMock).toHaveBeenCalledTimes(chamadasNaMontagem);

        lancamento.versao = 1;
        rerender();
        await waitFor(() => expect(fetchMock.mock.calls.length).toBeGreaterThan(chamadasNaMontagem));
    });
});
