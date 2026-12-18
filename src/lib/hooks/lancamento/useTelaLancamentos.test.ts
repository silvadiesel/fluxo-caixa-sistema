import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getQueryClient } from "@/lib/config/queryClient";
import type { ListaLancamentosResposta, ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { EVENTO_REAPLICAR_FILTROS } from "@/lib/utils/filtrosUrl";
import { useTelaLancamentos } from "./useTelaLancamentos";
import { prefetchTela } from "@/lib/utils/consultas";

const estado = vi.hoisted(() => ({
    params: new URLSearchParams(),
    user: null as { id: number } | null,
}));

vi.mock("next/navigation", () => ({ useSearchParams: () => estado.params }));
vi.mock("@/lib/hooks/useAuth", () => ({ useAuth: () => ({ user: estado.user, isLoading: false }) }));
vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo: vi.fn(), abrirEdicao: vi.fn() }),
}));

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 15, 10, 0));
    estado.params = new URLSearchParams();
    estado.user = null;
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe("useTelaLancamentos filters from the url", () => {
    it("should start with the filters and keep the API status from the url", () => {
        estado.params = new URLSearchParams("mes=12&ano=2026&texto=Revisão&status=pendente");
        const { result } = renderHook(() => useTelaLancamentos("receita"));
        expect(result.current.periodo).toEqual({ de: "2026-12", ate: "2026-12" });
        expect(result.current.busca).toBe("Revisão");
        expect(result.current.filtroStatus).toBe("pendente");
    });

    it("should keep the paid status from the url", () => {
        estado.params = new URLSearchParams("status=pago");
        const { result } = renderHook(() => useTelaLancamentos("receita"));
        expect(result.current.filtroStatus).toBe("pago");
    });

    it("should follow the url when it changes with the screen open", () => {
        estado.params = new URLSearchParams("mes=12&ano=2026&texto=Internet");
        const { result, rerender } = renderHook(() => useTelaLancamentos("receita"));

        estado.params = new URLSearchParams("mes=3&ano=2025&status=cancelado");
        rerender();

        expect(result.current.periodo).toEqual({ de: "2025-03", ate: "2025-03" });
        expect(result.current.busca).toBe("");
        expect(result.current.filtroStatus).toBe("cancelado");
    });

    it("should start with the overdue filter on from the url and turn it off when the url changes", () => {
        estado.params = new URLSearchParams("atrasadas=1");
        const { result, rerender } = renderHook(() => useTelaLancamentos("receita"));
        expect(result.current.verAtrasadas).toBe(true);
        expect(result.current.temFiltro).toBe(true);

        estado.params = new URLSearchParams("mes=todos&status=pendente");
        rerender();

        expect(result.current.verAtrasadas).toBe(false);
    });

    it("should apply the url filters again when the search picks the url the list is already on", () => {
        estado.params = new URLSearchParams("atrasadas=1");
        const { result } = renderHook(() => useTelaLancamentos("despesa"));
        act(() => result.current.setVerAtrasadas(false));
        expect(result.current.verAtrasadas).toBe(false);

        act(() => { window.dispatchEvent(new Event(EVENTO_REAPLICAR_FILTROS)); });

        expect(result.current.verAtrasadas).toBe(true);
    });

    it("should keep the filter the person chose while the url stays the same", () => {
        estado.params = new URLSearchParams("mes=12&ano=2026&texto=Internet&status=pendente");
        const { result, rerender } = renderHook(() => useTelaLancamentos("receita"));
        act(() => {
            result.current.setBusca("luz");
            result.current.setFiltroStatus("pago");
        });
        rerender();
        expect(result.current.busca).toBe("luz");
        expect(result.current.filtroStatus).toBe("pago");
    });
});

const subtotal = { valor: 300, quantidade: 3 };
const zero = { valor: 0, quantidade: 0 };
const resumo: ResumoLancamentos = {
    periodo: { total: 300, pago: 100, pendente: 200, quantidade: 3, media: 100 },
    porCategoria: [{ categoria: "Peças", valor: 300, valorAnterior: 0 }],
    comparacao: { pago: 100, pagoAnterior: 0 },
    seisMeses: [],
    contagem: { todos: 3, pago: 1, pendente: 2 },
    atrasadas: { ...zero, porMes: [] },
    encontradas: subtotal,
    blocos: { hoje: subtotal, proximas: zero, anteriores: zero },
};

function mockApi() {
    const dados: ListaLancamentosResposta["data"] = Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        descricao: `Receita ${i + 1}`,
        data: "2026-12-15",
        valor: i === 1 ? 1000 : 100,
        status: i === 1 ? "cancelado" : "pendente",
        categoria: "Peças",
        observacoes: "",
    }));
    const fetchMock = vi.fn(async (url: string) => {
        const { pathname, searchParams } = new URL(url, "http://localhost");
        if (pathname === "/api/receitaApi/resumo") return Response.json({ data: resumo });
        if (pathname !== "/api/receitaApi") return Response.json({ data: [] });

        const page = Number(searchParams.get("page"));
        const lista: ListaLancamentosResposta = {
            data: dados.slice((page - 1) * 10, page * 10),
            meta: { page, pageSize: 10, total: dados.length },
            dias: { "2026-12-15": subtotal },
        };
        return Response.json(lista);
    });
    vi.stubGlobal("fetch", fetchMock);
    estado.user = { id: 1 };

    return (rota = "/api/receitaApi") => fetchMock.mock.calls
        .map(([url]) => new URL(url, "http://localhost"))
        .filter(({ pathname }) => pathname === rota)
        .map(({ searchParams }) => Object.fromEntries(searchParams));
}

describe("useTelaLancamentos list and summary", () => {
    it("should request the current local day and month for the list and summary", async () => {
        const pedidos = mockApi();
        const { result } = renderHook(() => useTelaLancamentos("receita"));
        await waitFor(() => expect(result.current.resumo).toEqual(resumo));

        const filtros = { hoje: "2026-12-15", dataInicial: "2026-12-01", dataFinal: "2026-12-31" };
        expect(pedidos()[0]).toMatchObject({ ...filtros, ordem: "hoje" });
        expect(pedidos("/api/receitaApi/resumo")[0]).toMatchObject(filtros);
    });

    it("should request overdue receivables when the overdue filter is on", async () => {
        const pedidos = mockApi();
        const { result } = renderHook(() => useTelaLancamentos("receita"));
        await waitFor(() => expect(result.current.itens).toHaveLength(10));

        await act(async () => result.current.setVerAtrasadas(true));

        expect(pedidos().at(-1)).toMatchObject({ atrasadas: "1" });
        expect(pedidos("/api/receitaApi/resumo").at(-1)).toMatchObject({ atrasadas: "1" });
    });

    it("should not treat the list order as a filter", async () => {
        mockApi();
        const { result } = renderHook(() => useTelaLancamentos("receita"));
        await waitFor(() => expect(result.current.itens).toHaveLength(10));

        await act(async () => result.current.setOrdem("novas"));
        expect(result.current.temFiltro).toBe(false);

        await act(async () => result.current.setVerAtrasadas(true));
        await act(async () => result.current.limparFiltros());
        expect(result.current.temFiltro).toBe(false);
        expect(result.current.ordem).toBe("novas");
    });

    it("should return to the first page when choosing a category", async () => {
        const pedidos = mockApi();
        const { result } = renderHook(() => useTelaLancamentos("receita"));
        await waitFor(() => expect(result.current.totalPaginas).toBe(2));

        await act(async () => result.current.irParaPagina(2));
        await waitFor(() => expect(result.current.itens.map(({ id }) => id)).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]));

        await act(async () => result.current.setFiltroCategoria("Peças"));

        expect(result.current.page).toBe(1);
        expect(pedidos().at(-1)).toMatchObject({ categoria: "Peças", page: "1" });
    });

    it("should keep the first page visible when loading more receivables", async () => {
        mockApi();
        const { result } = renderHook(() => useTelaLancamentos("receita"));
        await waitFor(() => expect(result.current.itens).toHaveLength(10));

        await act(async () => result.current.verMais());

        await waitFor(() => expect(result.current.itens).toHaveLength(20));
        expect(result.current.itens[0].id).toBe(1);
        expect(result.current.itens[19].id).toBe(20);
    });

    it("should reload the list and summary after the entry form saves", async () => {
        const pedidos = mockApi();
        const { result } = renderHook(() => useTelaLancamentos("receita"));
        await waitFor(() => expect(result.current.resumo).toEqual(resumo));

        // Salvar um lançamento invalida o cache.
        await act(() => getQueryClient().invalidateQueries());

        await waitFor(() => expect(pedidos()).toHaveLength(2));
        expect(pedidos("/api/receitaApi/resumo")).toHaveLength(2);
    });

    it("should display a cancelled receivable without including it in any subtotal", async () => {
        mockApi();
        const { result } = renderHook(() => useTelaLancamentos("receita"));
        await waitFor(() => expect(result.current.itens).toHaveLength(10));

        expect(result.current.grupos[0].dias[0].itens.map(({ item }) => item)).toContainEqual(
            expect.objectContaining({ status: "cancelado", valor: 1000 }),
        );
        expect(result.current.grupos[0].dias[0].total).toEqual(subtotal);
        expect(result.current.resumo?.encontradas).toEqual(subtotal);
        expect(result.current.resumo?.blocos.hoje).toEqual(subtotal);
        expect(result.current.resumo?.contagem.todos).toBe(3);
    });
});

describe("useTelaLancamentos with the cache", () => {
    it("should open with the list the link prefetched for the same url, without asking again", async () => {
        const pedidos = mockApi();
        estado.params = new URLSearchParams("mes=3&ano=2025&status=pendente");
        await prefetchTela("/receita?mes=3&ano=2025&status=pendente", 1);

        const { result } = renderHook(() => useTelaLancamentos("receita"));

        expect(result.current.itens).toHaveLength(10);
        expect(result.current.resumo).toEqual(resumo);
        expect(pedidos()).toHaveLength(1);
        expect(pedidos("/api/receitaApi/resumo")).toHaveLength(1);
    });

    it("should keep the summary and the page count while the next page loads", async () => {
        const pedidos = mockApi();
        const { result } = renderHook(() => useTelaLancamentos("receita"));
        await waitFor(() => expect(result.current.totalPaginas).toBe(2));
        const fetchMock = vi.mocked(fetch);
        const responder = fetchMock.getMockImplementation()!;
        fetchMock.mockImplementation((url) =>
            String(url).includes("page=2") ? new Promise(() => {}) : responder(url));

        await act(async () => result.current.irParaPagina(2));

        await waitFor(() => expect(pedidos().at(-1)).toMatchObject({ page: "2" }));
        expect(result.current.resumo).toEqual(resumo);
        expect(result.current.totalPaginas).toBe(2);
    });

    it("should show the cached list at once when the screen opens again", async () => {
        const pedidos = mockApi();
        const primeira = renderHook(() => useTelaLancamentos("receita"));
        await waitFor(() => expect(primeira.result.current.itens).toHaveLength(10));
        primeira.unmount();

        const { result } = renderHook(() => useTelaLancamentos("receita"));

        expect(result.current.itens).toHaveLength(10);
        expect(pedidos()).toHaveLength(1);
    });
});
