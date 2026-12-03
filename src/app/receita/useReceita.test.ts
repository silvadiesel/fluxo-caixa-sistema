import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/AppToaster";
import type { ListaReceitasResposta, ResumoReceitas } from "@/lib/types/receitaLista.types";
import { useReceita } from "./useReceita";

const estado = vi.hoisted(() => ({
    params: new URLSearchParams(),
    user: null as { id: number } | null,
    versao: 0,
}));

vi.mock("next/navigation", () => ({ useSearchParams: () => estado.params }));
vi.mock("@/lib/hooks/useAuth", () => ({ useAuth: () => ({ user: estado.user, isLoading: false }) }));
vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo: vi.fn(), abrirEdicao: vi.fn(), versao: estado.versao }),
}));

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 15, 10, 0));
    estado.params = new URLSearchParams();
    estado.user = null;
    estado.versao = 0;
});

describe("useReceita receipt confirmation", () => {
    it("should update only status and date when receiving and restore both when undoing", async () => {
        const receita = {
            id: 1, usuarioId: 1, descricao: "Revisão", categoria: "Serviços", valor: 4800,
            status: "Pendente" as const, data: "2026-12-10", observacoes: "Conferir recibo",
        };
        const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }));
        vi.stubGlobal("fetch", fetchMock);
        render(createElement(AppToaster));
        const { result } = renderHook(() => useReceita());

        await act(async () => {
            expect(await result.current.receber(receita, "2026-12-12")).toBe(true);
        });
        expect(await screen.findByRole("status")).toHaveTextContent("Revisão marcada como recebida");
        await userEvent.click(screen.getByRole("button", { name: "Desfazer" }));
        expect(await screen.findByText("A receita voltou para Pendente")).toBeVisible();

        const patches = fetchMock.mock.calls.map(([url, init]) => ({
            url, metodo: init?.method, corpo: JSON.parse(String(init?.body)),
        }));
        expect(patches).toEqual([
            { url: "/api/receitaApi/1", metodo: "PATCH", corpo: { status: "pago", data: "2026-12-12" } },
            { url: "/api/receitaApi/1", metodo: "PATCH", corpo: { status: "pendente", data: "2026-12-10" } },
        ]);
    });
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe("useReceita filters from the url", () => {
    it("should start with the filters from the url, with status shown as the screen names it", () => {
        estado.params = new URLSearchParams("mes=12&ano=2026&texto=Revisão&status=pendente");
        const { result } = renderHook(() => useReceita());
        expect(result.current.periodo).toEqual({ de: "2026-12", ate: "2026-12" });
        expect(result.current.busca).toBe("Revisão");
        expect(result.current.filtroStatus).toBe("Pendente");
    });

    it("should show status pago as Recebido", () => {
        estado.params = new URLSearchParams("status=pago");
        const { result } = renderHook(() => useReceita());
        expect(result.current.filtroStatus).toBe("Recebido");
    });

    it("should follow the url when it changes with the screen open", () => {
        estado.params = new URLSearchParams("mes=12&ano=2026&texto=Internet");
        const { result, rerender } = renderHook(() => useReceita());

        estado.params = new URLSearchParams("mes=3&ano=2025&status=cancelado");
        rerender();

        expect(result.current.periodo).toEqual({ de: "2025-03", ate: "2025-03" });
        expect(result.current.busca).toBe("");
        expect(result.current.filtroStatus).toBe("Cancelado");
    });

    it("should keep the filter the person chose while the url stays the same", () => {
        estado.params = new URLSearchParams("mes=12&ano=2026&texto=Internet&status=pendente");
        const { result, rerender } = renderHook(() => useReceita());
        act(() => {
            result.current.setBusca("luz");
            result.current.setFiltroStatus("Recebido");
        });
        rerender();
        expect(result.current.busca).toBe("luz");
        expect(result.current.filtroStatus).toBe("Recebido");
    });
});

const subtotal = { valor: 300, quantidade: 3 };
const zero = { valor: 0, quantidade: 0 };
const resumo: ResumoReceitas = {
    periodo: { total: 300, recebido: 100, aReceber: 200, quantidade: 3, media: 100 },
    porCategoria: [{ categoria: "Peças", valor: 300 }],
    comparacao: { recebido: 100, recebidoAnterior: 0 },
    seisMeses: [],
    contagem: { todos: 3, recebido: 1, pendente: 2 },
    atrasadas: { ...zero, porMes: [] },
    encontradas: subtotal,
    blocos: { hoje: subtotal, proximas: zero, anteriores: zero },
};

function mockApi() {
    const dados: ListaReceitasResposta["data"] = Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        descricao: `Receita ${i + 1}`,
        data: "2026-12-15",
        valor: i === 1 ? 1000 : 100,
        status: i === 1 ? "Cancelado" : "Pendente",
        categoria: "Peças",
        usuarioId: 1,
    }));
    const fetchMock = vi.fn(async (url: string) => {
        const { pathname, searchParams } = new URL(url, "http://localhost");
        if (pathname === "/api/receitaApi/resumo") return Response.json({ data: resumo });
        if (pathname !== "/api/receitaApi") return Response.json({ data: [] });

        const page = Number(searchParams.get("page"));
        const lista: ListaReceitasResposta = {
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

describe("useReceita list and summary", () => {
    it("should request the current local day and month for the list and summary", async () => {
        const pedidos = mockApi();
        const { result } = renderHook(() => useReceita());
        await waitFor(() => expect(result.current.resumo).toEqual(resumo));

        const filtros = { hoje: "2026-12-15", dataInicial: "2026-12-01", dataFinal: "2026-12-31" };
        expect(pedidos()[0]).toMatchObject({ ...filtros, ordem: "hoje" });
        expect(pedidos("/api/receitaApi/resumo")[0]).toMatchObject(filtros);
    });

    it("should request overdue receivables when the overdue filter is on", async () => {
        const pedidos = mockApi();
        const { result } = renderHook(() => useReceita());
        await waitFor(() => expect(result.current.itens).toHaveLength(10));

        await act(async () => result.current.setVerAtrasadas(true));

        expect(pedidos().at(-1)).toMatchObject({ atrasadas: "1" });
        expect(pedidos("/api/receitaApi/resumo").at(-1)).toMatchObject({ atrasadas: "1" });
    });

    it("should not treat the list order as a filter", async () => {
        mockApi();
        const { result } = renderHook(() => useReceita());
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
        const { result } = renderHook(() => useReceita());
        await waitFor(() => expect(result.current.totalPaginas).toBe(2));

        await act(async () => result.current.irParaPagina(2));
        expect(result.current.itens.map(({ id }) => id)).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);

        await act(async () => result.current.setFiltroCategoria("Peças"));

        expect(result.current.page).toBe(1);
        expect(pedidos().at(-1)).toMatchObject({ categoria: "Peças", page: "1" });
    });

    it("should keep the first page visible when loading more receivables", async () => {
        mockApi();
        const { result } = renderHook(() => useReceita());
        await waitFor(() => expect(result.current.itens).toHaveLength(10));

        await act(async () => result.current.verMais());

        expect(result.current.itens).toHaveLength(20);
        expect(result.current.itens[0].id).toBe(1);
        expect(result.current.itens[19].id).toBe(20);
    });

    it("should reload the list and summary after the entry form saves", async () => {
        const pedidos = mockApi();
        const { result, rerender } = renderHook(() => useReceita());
        await waitFor(() => expect(result.current.resumo).toEqual(resumo));

        estado.versao += 1;
        await act(async () => rerender());

        expect(pedidos()).toHaveLength(2);
        expect(pedidos("/api/receitaApi/resumo")).toHaveLength(2);
    });

    it("should display a cancelled receivable without including it in any subtotal", async () => {
        mockApi();
        const { result } = renderHook(() => useReceita());
        await waitFor(() => expect(result.current.itens).toHaveLength(10));

        expect(result.current.grupos[0].dias[0].itens.map(({ receita }) => receita)).toContainEqual(
            expect.objectContaining({ status: "Cancelado", valor: 1000 }),
        );
        expect(result.current.grupos[0].dias[0].total).toEqual(subtotal);
        expect(result.current.resumo?.encontradas).toEqual(subtotal);
        expect(result.current.resumo?.blocos.hoje).toEqual(subtotal);
        expect(result.current.resumo?.contagem.todos).toBe(3);
    });
});
