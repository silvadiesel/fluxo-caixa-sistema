import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { usePendentesPainel } from "./usePendentesPainel";

const hoje = "2026-12-15";

const item: ItemLista = {
    id: 7, descricao: "Internet", categoria: "Contas", valor: 189.9, data: "2026-12-14", status: "pendente", observacoes: "",
};

const fetchMock = vi.fn<(url: string) => Promise<unknown>>(async () => ({
    ok: true,
    json: async () => ({ data: [item], meta: { page: 1, pageSize: 5, total: 8 }, dias: {} }),
}));

function ultimaBusca() {
    const url = new URL(fetchMock.mock.calls.at(-1)![0], "http://localhost");
    return { caminho: url.pathname, params: Object.fromEntries(url.searchParams) };
}

const base = { status: "pendente", ordem: "antigas", pageSize: "5" };

beforeEach(() => {
    fetchMock.mockClear();
    vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

async function montar() {
    const hook = renderHook(({ versao, aberta }) => usePendentesPainel(hoje, versao, aberta), {
        initialProps: { versao: 0, aberta: true },
    });
    await waitFor(() => expect(hook.result.current.estado).toBe("pronto"));
    return hook;
}

describe("usePendentesPainel", () => {
    it("should list every pending expense, oldest first, 5 per page", async () => {
        const { result } = await montar();

        expect(ultimaBusca()).toEqual({ caminho: "/api/despesaApi", params: { ...base, page: "1" } });
        expect(result.current.itens).toEqual([item]);
        expect(result.current.total).toBe(8);
    });

    it("should request the URL of each filter", async () => {
        const { result } = await montar();

        act(() => result.current.setFiltro("vencidas"));
        await waitFor(() => expect(ultimaBusca().params).toEqual({ ...base, page: "1", atrasadas: "1", hoje }));

        act(() => result.current.setFiltro("proximas"));
        await waitFor(() =>
            expect(ultimaBusca().params).toEqual({ ...base, page: "1", dataInicial: hoje, dataFinal: "2026-12-22" }),
        );

        act(() => result.current.setFiltro("futuras"));
        await waitFor(() => expect(ultimaBusca().params).toEqual({ ...base, page: "1", dataInicial: "2026-12-23" }));
    });

    it("should request page 2 on next and go back to page 1 when the filter changes", async () => {
        const { result } = await montar();

        act(() => result.current.proxima());
        await waitFor(() => expect(ultimaBusca().params.page).toBe("2"));
        expect(result.current.pagina).toBe(2);

        act(() => result.current.setFiltro("vencidas"));
        await waitFor(() => expect(ultimaBusca().params.atrasadas).toBe("1"));
        expect(ultimaBusca().params.page).toBe("1");
        expect(result.current.pagina).toBe(1);
    });

    it("should not go past the last page", async () => {
        const { result } = await montar();

        act(() => result.current.proxima());
        await waitFor(() => expect(result.current.pagina).toBe(2));
        act(() => result.current.proxima());

        expect(result.current.pagina).toBe(2);
    });

    it("should go back a page when a settlement empties the last one", async () => {
        const { result, rerender } = await montar();
        act(() => result.current.proxima());
        await waitFor(() => expect(result.current.pagina).toBe(2));

        fetchMock.mockImplementation(async (url: string) => {
            const pagina = new URL(url, "http://localhost").searchParams.get("page");
            return {
                ok: true,
                json: async () => ({ data: pagina === "1" ? [item] : [], meta: { page: Number(pagina), pageSize: 5, total: 5 }, dias: {} }),
            };
        });
        rerender({ versao: 1, aberta: true });

        await waitFor(() => expect(result.current.pagina).toBe(1));
        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(result.current.itens).toEqual([item]);
        expect(result.current.total).toBe(5);
    });

    it("should only fetch while the tab is open", async () => {
        const { result, rerender } = renderHook(({ versao, aberta }) => usePendentesPainel(hoje, versao, aberta), {
            initialProps: { versao: 0, aberta: false },
        });
        rerender({ versao: 1, aberta: false });
        expect(fetchMock).not.toHaveBeenCalled();

        rerender({ versao: 1, aberta: true });
        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("should keep the list on screen while it reloads after a change", async () => {
        const { result, rerender } = await montar();

        fetchMock.mockImplementationOnce(() => new Promise(() => {}));
        rerender({ versao: 1, aberta: true });

        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
        expect(result.current.estado).toBe("pronto");
        expect(result.current.itens).toEqual([item]);
    });

    it("should fetch again when versao changes", async () => {
        const { rerender } = await montar();

        rerender({ versao: 1, aberta: true });

        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    });
});
