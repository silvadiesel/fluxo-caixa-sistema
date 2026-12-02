import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ResultadoBusca } from "@/lib/types/busca.types";
import { useResultadosBusca } from "./useResultadosBusca";

const vazio: ResultadoBusca = {
    despesas: { itens: [], total: 0 },
    receitas: { itens: [], total: 0 },
    ultimos: [],
};

let fetchMock: ReturnType<typeof vi.fn>;

const termoPedido = (chamada: number) =>
    new URL(String(fetchMock.mock.calls[chamada][0]), "http://localhost").searchParams.get("q");
const sinalPedido = (chamada: number) =>
    (fetchMock.mock.calls[chamada][1] as RequestInit).signal as AbortSignal;

beforeEach(() => {
    vi.useFakeTimers();
    fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ data: vazio }) }));
    vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe("useResultadosBusca", () => {
    it("should send a single request 150 ms after the last key", () => {
        const { rerender } = renderHook(({ termo }) => useResultadosBusca(termo), {
            initialProps: { termo: "b" },
        });
        for (const termo of ["bo", "bos", "bosc", "bosch"]) {
            act(() => vi.advanceTimersByTime(50));
            rerender({ termo });
        }
        act(() => vi.advanceTimersByTime(149));
        expect(fetchMock).not.toHaveBeenCalled();

        act(() => vi.advanceTimersByTime(1));
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(termoPedido(0)).toBe("bosch");
    });

    it("should abort the previous request when the term changes", () => {
        fetchMock.mockImplementation(() => new Promise(() => {}));
        const { rerender, result } = renderHook(({ termo }) => useResultadosBusca(termo), {
            initialProps: { termo: "bos" },
        });
        act(() => vi.advanceTimersByTime(150));
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(result.current.carregando).toBe(true);

        rerender({ termo: "bosch" });
        expect(sinalPedido(0).aborted).toBe(true);

        act(() => vi.advanceTimersByTime(150));
        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(sinalPedido(1).aborted).toBe(false);
    });

    it("should send the current year with the request", () => {
        renderHook(() => useResultadosBusca("bosch"));
        act(() => vi.advanceTimersByTime(150));

        const url = new URL(String(fetchMock.mock.calls[0][0]), "http://localhost");
        expect(url.searchParams.get("ano")).toBe(String(new Date().getFullYear()));
    });

    it("should not let a late answer of the aborted request overwrite the new one", async () => {
        const respostas: ((r: unknown) => void)[] = [];
        fetchMock.mockImplementation(() => new Promise((resolve) => respostas.push(resolve)));
        const antigo = { ...vazio, despesas: { itens: [], total: 1 } };
        const novo = { ...vazio, despesas: { itens: [], total: 2 } };
        const responder = (i: number, data: ResultadoBusca) =>
            act(async () => respostas[i]({ ok: true, json: async () => ({ data }) }));

        const { rerender, result } = renderHook(({ termo }) => useResultadosBusca(termo), {
            initialProps: { termo: "bos" },
        });
        act(() => vi.advanceTimersByTime(150));
        rerender({ termo: "bosch" });
        act(() => vi.advanceTimersByTime(150));

        await responder(1, novo);
        await responder(0, antigo);

        expect(result.current).toEqual({ resultado: novo, carregando: false });
    });

    it("should encode %_*[ in the URL and return the result", async () => {
        const { result } = renderHook(() => useResultadosBusca("%_*["));
        await act(async () => vi.advanceTimersByTimeAsync(150));

        expect(String(fetchMock.mock.calls[0][0])).not.toContain("%_*[");
        expect(termoPedido(0)).toBe("%_*[");
        expect(result.current).toEqual({ resultado: vazio, carregando: false });
    });
});
