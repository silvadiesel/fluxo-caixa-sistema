import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createElement } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/AppToaster";
import type { ItemLista, ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { useDespesa } from "./useDespesa";

const navegacao = vi.hoisted(() => ({ params: new URLSearchParams() }));

vi.mock("next/navigation", () => ({ useSearchParams: () => navegacao.params }));
vi.mock("@/lib/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: 1 }, isLoading: false }) }));
vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo: vi.fn(), abrirEdicao: vi.fn(), versao: 0 }),
}));

const conta: ItemLista = {
    id: 7, descricao: "Conta de luz", categoria: "Energia", valor: 300,
    status: "pendente", data: "2026-12-10", observacoes: "Conferir recibo",
};
const zero = { quantidade: 0, valor: 0 };
const subtotal = { quantidade: 1, valor: 300 };
const resumo: ResumoLancamentos = {
    periodo: { total: 300, pago: 0, pendente: 300, quantidade: 1, media: 300 },
    porCategoria: [{ categoria: "Energia", valor: 300, valorAnterior: 0 }],
    comparacao: { pago: 0, pagoAnterior: 0 },
    seisMeses: [],
    contagem: { todos: 1, pago: 0, pendente: 1 },
    atrasadas: { ...subtotal, porMes: [{ mes: "2026-12", quantidade: 1 }] },
    proximos7: zero,
    encontradas: subtotal,
    blocos: { hoje: zero, proximas: zero, anteriores: subtotal },
};

function mockApi() {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
        const { pathname } = new URL(url, "http://localhost");
        if (pathname === "/api/despesaApi/resumo") return Response.json({ data: resumo });
        if (pathname === "/api/despesaApi") {
            return Response.json({
                data: [conta], meta: { page: 1, pageSize: 10, total: 1 },
                dias: { [conta.data]: subtotal },
            });
        }
        if (pathname === "/api/despesaApi/7" && init?.method === "PATCH") {
            return new Response(null, { status: 204 });
        }
        return Response.json({ data: [] });
    });
    vi.stubGlobal("fetch", fetchMock);

    return {
        pedidos: (rota: string) => fetchMock.mock.calls
            .map(([url]) => new URL(url, "http://localhost"))
            .filter(({ pathname }) => pathname === rota)
            .map(({ searchParams }) => Object.fromEntries(searchParams)),
        patches: () => fetchMock.mock.calls
            .filter(([, init]) => init?.method === "PATCH")
            .map(([url, init]) => [url, JSON.parse(String(init?.body))]),
    };
}

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 15, 10, 0));
    navegacao.params = new URLSearchParams();
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

it("should request expenses in today-first order and use the URL period in both requests", async () => {
    navegacao.params = new URLSearchParams("mes=11&ano=2026&ate=2026-12");
    const { pedidos } = mockApi();
    const { result } = renderHook(useDespesa);
    await waitFor(() => expect(result.current.resumo).toEqual(resumo));

    const periodo = { hoje: "2026-12-15", dataInicial: "2026-11-01", dataFinal: "2026-12-31" };
    expect(pedidos("/api/despesaApi")[0]).toMatchObject({ ...periodo, ordem: "hoje" });
    expect(pedidos("/api/despesaApi/resumo")[0]).toMatchObject(periodo);
});

it("should request overdue expenses when the overdue filter is on", async () => {
    const { pedidos } = mockApi();
    const { result } = renderHook(useDespesa);
    await waitFor(() => expect(result.current.resumo).toEqual(resumo));

    await act(async () => result.current.setVerAtrasadas(true));

    expect(pedidos("/api/despesaApi").at(-1)).toMatchObject({ atrasadas: "1" });
    expect(pedidos("/api/despesaApi/resumo").at(-1)).toMatchObject({ atrasadas: "1" });
});

it("should patch only the status and date when paying and restore both when undoing", async () => {
    const { patches } = mockApi();
    render(createElement(AppToaster));
    const { result } = renderHook(useDespesa);
    await waitFor(() => expect(result.current.resumo).toEqual(resumo));

    await act(async () => { await result.current.baixar(conta, "2026-12-15"); });
    expect(await screen.findByText("Conta de luz marcada como paga")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Desfazer" }));
    expect(await screen.findByText("A despesa voltou para Pendente")).toBeVisible();

    expect(patches()).toEqual([
        ["/api/despesaApi/7", { status: "pago", data: "2026-12-15" }],
        ["/api/despesaApi/7", { status: "pendente", data: "2026-12-10" }],
    ]);
});
