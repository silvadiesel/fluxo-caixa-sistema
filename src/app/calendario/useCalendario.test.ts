import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CalendarioResposta, ContaCalendario } from "@/lib/types/calendario.types";
import { getQueryClient } from "@/lib/config/queryClient";
import { definirTelaLarga } from "../../../vitest.setup";
import { useCalendario } from "./useCalendario";
import { prefetchTela } from "@/lib/utils/consultas";

const lancamento = vi.hoisted(() => ({ versao: 0, abrirNovo: vi.fn(), abrirEdicao: vi.fn() }));
const avisos = vi.hoisted(() => ({ avisoErro: vi.fn() }));

vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => lancamento,
}));

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" }, isLoading: false }),
}));

vi.mock("@/lib/utils/avisos", async (original) => ({
    ...(await original<typeof import("@/lib/utils/avisos")>()),
    avisoErro: avisos.avisoErro,
}));

const URL_DEZEMBRO = "/api/calendario?inicio=2026-11-29&fim=2027-01-02&hoje=2026-12-15";
const URL_JANEIRO = "/api/calendario?inicio=2026-12-27&fim=2027-02-06&hoje=2026-12-15";
const URL_FEVEREIRO = "/api/calendario?inicio=2027-01-31&fim=2027-03-06&hoje=2026-12-15";

const totalZero = { valor: 0, quantidade: 0 };

// A resposta leva uma conta no primeiro dia do intervalo, para o teste saber de qual pedido vieram os dados.
function respostaPara(url: string): CalendarioResposta {
    const inicio = new URL(url, "http://localhost").searchParams.get("inicio")!;
    const conta: ContaCalendario = {
        id: 1, tipo: "despesa", status: "pendente", descricao: "Internet", categoria: "Contas", valor: 189.9, data: inicio, observacoes: "",
    };
    return {
        contas: [conta],
        atrasadas: totalZero,
        totais: {
            vencidas: totalZero,
            proximas7Dias: totalZero,
            despesasDoMes: totalZero,
            aReceberNoMes: { ...totalZero, atrasadas: 0 },
        },
    };
}

const respostaOk = (url: string) => ({ ok: true, json: async () => ({ data: respostaPara(url) }) });

const fetchMock = vi.fn(async (url: string) => respostaOk(url));
const urlsPedidas = () => fetchMock.mock.calls.map(([url]) => url);

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 15, 10, 0));
    lancamento.versao = 0;
    lancamento.abrirNovo.mockClear();
    lancamento.abrirEdicao.mockClear();
    avisos.avisoErro.mockClear();
    fetchMock.mockClear();
    fetchMock.mockImplementation(async (url: string) => respostaOk(url));
    vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
    definirTelaLarga(true);
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

async function montar() {
    const hook = renderHook(() => useCalendario());
    await waitFor(() => expect(hook.result.current.estado).toBe("pronto"));
    return hook;
}

describe("useCalendario", () => {
    it("should load the month grid of today on mount", async () => {
        const { result } = await montar();

        expect(urlsPedidas()).toEqual([URL_DEZEMBRO]);
        expect(result.current.hoje).toBe("2026-12-15");
        expect(result.current.textoPeriodo).toBe("Dezembro 2026");
        expect(result.current.dados?.contas[0].data).toBe("2026-11-29");
    });

    it("should request the next month when moving forward", async () => {
        const { result } = await montar();

        act(() => result.current.mover(1));

        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(urlsPedidas()).toEqual([URL_DEZEMBRO, URL_JANEIRO]);
        expect(result.current.textoPeriodo).toBe("Janeiro 2027");
    });

    it("should request the week when switching to the week view", async () => {
        const { result } = await montar();

        act(() => result.current.setVisao("semana"));

        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
        expect(urlsPedidas()[1]).toBe("/api/calendario?inicio=2026-12-13&fim=2026-12-19&hoje=2026-12-15");
    });

    it("should not request again when switching to the list view in the same month", async () => {
        const { result } = await montar();

        act(() => result.current.setVisao("lista"));

        expect(result.current.estado).toBe("pronto");
        expect(result.current.textoPeriodo).toBe("Dezembro 2026");
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("should keep the newest month when an older response arrives last", async () => {
        const pendentes = new Map<string, () => void>();
        const { result } = await montar();
        fetchMock.mockImplementation(
            (url: string) => new Promise((resolve) => pendentes.set(url, () => resolve(respostaOk(url)))),
        );

        act(() => result.current.mover(1));
        act(() => result.current.mover(1));
        await waitFor(() => expect(pendentes.size).toBe(2));

        await act(async () => pendentes.get(URL_FEVEREIRO)!());
        await act(async () => pendentes.get(URL_JANEIRO)!());

        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(result.current.textoPeriodo).toBe("Fevereiro 2027");
        expect(result.current.dados?.contas[0].data).toBe("2027-01-31");
    });

    it("should not show the previous range's accounts while the next one loads or fails", async () => {
        const { result } = await montar();
        expect(result.current.diaDe("2026-11-29").contas.length).toBe(1);

        fetchMock.mockImplementation(() => new Promise(() => {}));
        act(() => result.current.mover(1));
        expect(result.current.estado).toBe("carregando");
        expect(result.current.diaDe("2026-11-29").contas.length).toBe(0);

        fetchMock.mockImplementation(async () => ({ ok: false, status: 500, json: async () => ({}) }) as never);
        act(() => result.current.mover(1));
        await waitFor(() => expect(result.current.estado).toBe("erro"));
        expect(result.current.diaDe("2026-11-29").contas.length).toBe(0);
    });

    it("should show the error when reloading the same range fails, not the old data as current", async () => {
        const { result } = await montar();

        fetchMock.mockImplementationOnce(async () => ({ ok: false, status: 500, json: async () => ({}) }) as never);
        // Salvar um lançamento invalida o cache.
        await act(() => getQueryClient().invalidateQueries());

        await waitFor(() => expect(result.current.estado).toBe("erro"));
        expect(result.current.diaDe("2026-11-29").contas).toEqual([]);
    });

    it("should follow the turn of the day while the page stays open", async () => {
        const { result, rerender } = await montar();
        expect(result.current.hoje).toBe("2026-12-15");

        vi.setSystemTime(new Date(2026, 11, 16, 0, 5));
        rerender();

        expect(result.current.hoje).toBe("2026-12-16");
        expect(result.current.referencia).toBe("2026-12-15");
    });

    it("should show the error and retry the same request", async () => {
        fetchMock.mockImplementationOnce(async () => ({ ok: false, status: 500, json: async () => ({}) }) as never);
        const { result } = renderHook(() => useCalendario());

        await waitFor(() => expect(result.current.estado).toBe("erro"));
        expect(avisos.avisoErro).toHaveBeenCalledWith(
            "Não foi possível carregar o calendário",
            expect.objectContaining({ acao: expect.objectContaining({ rotulo: "Tentar de novo" }) }),
        );

        act(() => result.current.tentarDeNovo());

        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(urlsPedidas()).toEqual([URL_DEZEMBRO, URL_DEZEMBRO]);
    });

    it("should fetch again when a save elsewhere invalidates the cache", async () => {
        const { rerender } = await montar();

        rerender();
        expect(fetchMock).toHaveBeenCalledTimes(1);

        await act(() => getQueryClient().invalidateQueries());
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
        expect(urlsPedidas()[1]).toBe(URL_DEZEMBRO);
    });

    it("should select a day and list its accounts", async () => {
        const { result } = await montar();

        // Um dia de novembro troca o mês exibido; as contas dele chegam com a carga de novembro.
        act(() => result.current.selecionarDia("2026-11-01"));
        expect(result.current.referencia).toBe("2026-11-01");
        await waitFor(() => expect(result.current.estado).toBe("pronto"));

        expect(result.current.diaSelecionado.contas.map((c) => c.descricao)).toEqual(["Internet"]);
    });

    it("should open the list of one type of a day and drop it when no account of that type is left", async () => {
        const { result } = await montar();

        act(() => result.current.abrirLista({ data: "2026-11-29", tipo: "despesa" }));
        expect(result.current.listaAberta?.contas.map((c) => c.descricao)).toEqual(["Internet"]);
        expect(result.current.listaAberta?.total).toBe(189.9);

        act(() => result.current.abrirLista({ data: "2026-11-29", tipo: "receita" }));
        expect(result.current.listaAberta).toBeNull();
    });

    it("should go back to the selected day tab when a day is picked", async () => {
        const { result } = await montar();
        expect(result.current.aba).toBe("dia");

        act(() => result.current.setAba("pendentes"));
        act(() => result.current.selecionarDia("2026-12-22"));

        expect(result.current.aba).toBe("dia");
    });

    it("should change versaoDados when the data is reloaded, so the side panel reloads too", async () => {
        const { result } = await montar();
        const antes = result.current.versaoDados;

        act(() => result.current.tentarDeNovo());

        expect(result.current.versaoDados).not.toBe(antes);
    });

    it("should open a new entry on the selected day", async () => {
        const { result } = await montar();

        act(() => result.current.selecionarDia("2026-12-22"));
        act(() => result.current.novo("receita"));

        expect(lancamento.abrirNovo).toHaveBeenCalledWith("receita", "2026-12-22");
    });

    it("should close the view and open the edit form as a pending entry", async () => {
        const { result } = await montar();
        const conta = result.current.diaDe("2026-11-29").contas[0];

        act(() => result.current.abrirConta(conta));
        act(() => result.current.editar(conta));

        expect(result.current.contaAberta).toBeNull();
        expect(lancamento.abrirEdicao).toHaveBeenCalledWith({
            id: 1, tipo: "despesa", descricao: "Internet", categoria: "Contas", valor: 189.9,
            data: "2026-11-29", status: "pendente", observacoes: "",
        });
    });
    it("should stay on the month grid on a narrow screen, whatever view was chosen", async () => {
        const { result } = await montar();

        act(() => result.current.setVisao("semana"));
        act(() => definirTelaLarga(false));

        expect(result.current.visao).toBe("mes");
        expect(result.current.textoPeriodo).toBe("Dezembro 2026");
        // Dezembro já está no cache: volta na hora, sem pedir de novo.
        expect(result.current.estado).toBe("pronto");
        expect(result.current.dados?.contas[0].data).toBe("2026-11-29");
    });

    it("should delete the account asked for and reload the calendar", async () => {
        const { result } = await montar();
        const conta = result.current.dados!.contas[0];

        act(() => result.current.pedirExclusao(conta));
        let excluiu = false;
        await act(async () => { excluiu = await result.current.excluir(); });

        expect(excluiu).toBe(true);
        expect(fetchMock).toHaveBeenCalledWith("/api/despesaApi/1", { method: "DELETE" });
        expect(result.current.paraExcluir).toBeNull();
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
        expect(urlsPedidas()[2]).toBe(URL_DEZEMBRO);
    });
});

describe("useCalendario with the cache", () => {
    it("should open with the month the menu prefetched, without asking again", async () => {
        await prefetchTela("/calendario", 1);

        const { result } = renderHook(() => useCalendario());

        expect(result.current.estado).toBe("pronto");
        expect(urlsPedidas()).toEqual([URL_DEZEMBRO]);
    });
});
