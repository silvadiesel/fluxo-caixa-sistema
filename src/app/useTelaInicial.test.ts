import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ResumoTelaInicial } from "@/lib/types/resumo.types";
import { getQueryClient } from "@/lib/config/queryClient";
import { useTelaInicial } from "./useTelaInicial";
import { prefetchTela } from "@/lib/utils/consultas";

const lancamento = vi.hoisted(() => ({ versao: 0, abrirNovo: vi.fn() }));

vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({
        abrirNovo: lancamento.abrirNovo,
        abrirEdicao: vi.fn(),
        versao: lancamento.versao,
    }),
}));

const auth = vi.hoisted(() => ({
    user: null as { id: number; nome: string; email: string } | null,
    isLoading: false,
}));

vi.mock("@/lib/hooks/useAuth", () => ({ useAuth: () => auth }));

const abrirBusca = vi.hoisted(() => vi.fn());
vi.mock("@/lib/hooks/useBusca", () => ({ useBusca: () => ({ abrir: abrirBusca }) }));

const toastErro = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({ toast: { error: toastErro, success: vi.fn() } }));

const zerado: ResumoTelaInicial = {
    mes: "2026-12",
    entradas: { pago: 0, quantidadePagos: 0, pendente: 0, total: 0 },
    saidas: { pago: 0, quantidadePagos: 0, pendente: 0, total: 0 },
    maiorImpacto: null,
    aReceber: { valor: 0, quantidade: 0, emAtraso: 0 },
    aPagar: { valor: 0, quantidade: 0, emAtraso: 0 },
    mesAnterior: { entradas: 0, saidas: 0 },
    proximosVencimentos: [],
    ultimasReceitas: [],
    ultimasDespesas: [],
    ultimasAtividades: [],
    seisMeses: [],
};

const resumo: ResumoTelaInicial = {
    ...zerado,
    entradas: { pago: 84320, quantidadePagos: 23, pendente: 2000, total: 86320 },
    saidas: { pago: 61745.5, quantidadePagos: 41, pendente: 1500, total: 63245.5 },
    aReceber: { valor: 12400, quantidade: 5, emAtraso: 0 },
    aPagar: { valor: 9870, quantidade: 7, emAtraso: 1 },
    mesAnterior: { entradas: 75000, saidas: 60000 },
};

let resposta: ResumoTelaInicial;
type Resposta = { ok: boolean; json(): Promise<{ data: ResumoTelaInicial }> };
const fetchMock = vi.fn<(url: string) => Promise<Resposta>>(async () => ({
    ok: true,
    json: async () => ({ data: resposta }),
}));

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 15, 10, 0));
    lancamento.versao = 0;
    auth.user = { id: 1, nome: "Larissa", email: "dev@mabi.local" };
    auth.isLoading = false;
    toastErro.mockClear();
    resposta = resumo;
    fetchMock.mockClear();
    vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe("useTelaInicial", () => {
    it("pede o resumo com a data de hoje do cliente", async () => {
        const { result } = renderHook(() => useTelaInicial());

        await waitFor(() => expect(result.current.resumo).not.toBeNull());
        expect(fetchMock).toHaveBeenCalledWith("/api/resumo?hoje=2026-12-15");
        expect(result.current.hoje).toBe("2026-12-15");
        expect(result.current.mesNome).toBe("dezembro");
        expect(result.current.mesAnteriorNome).toBe("novembro");
    });

    it("calcula o saldo do mês e o saldo previsto", async () => {
        const { result } = renderHook(() => useTelaInicial());

        await waitFor(() => expect(result.current.resumo).not.toBeNull());
        expect(result.current.saldoMes).toBe(22574.5);
        expect(result.current.saldoPrevisto).toBe(25104.5);
    });

    it("com tudo zerado as variações são null e nada vira NaN", async () => {
        resposta = zerado;
        const { result } = renderHook(() => useTelaInicial());

        await waitFor(() => expect(result.current.resumo).not.toBeNull());
        expect(result.current.variacaoEntradas).toBeNull();
        expect(result.current.variacaoSaidas).toBeNull();
        expect(result.current.diferencaSaldo).toBeNull();
        expect(result.current.saldoMes).toBe(0);
        expect(result.current.saldoPrevisto).toBe(0);
    });

    it("sem sessão não pede o resumo nem mostra erro", async () => {
        auth.user = null;
        const { result } = renderHook(() => useTelaInicial());

        await act(async () => {});
        expect(fetchMock).not.toHaveBeenCalled();
        expect(toastErro).not.toHaveBeenCalled();
        expect(result.current.erro).toBe(false);
    });

    it("entrega os totais já formatados para a page", async () => {
        const { result } = renderHook(() => useTelaInicial());

        expect(result.current.totais.aReceber).toEqual({ valor: "—", texto: "", selos: [] });
        expect(result.current.barraPendentes).toBeNull();
        await waitFor(() => expect(result.current.resumo).not.toBeNull());
        expect(result.current.totais).toEqual({
            aReceber: { valor: "R$\u00a012.400,00", texto: "", selos: [{ texto: "5 pendentes", tom: "bom" }] },
            aPagar: {
                valor: "R$\u00a09.870,00",
                texto: "",
                selos: [{ texto: "7 pendentes", tom: "neutro" }, { texto: "1 vencida", tom: "ruim" }],
            },
            saldoPrevisto: { valor: "R$\u00a025.104,50", texto: "se tudo que está pendente for pago e recebido", negativo: false },
        });
        expect(result.current.barraPendentes).toEqual({ aReceber: 12400, aPagar: 9870 });
        expect(result.current.mesRotulo).toBe("Dezembro de 2026");
    });

    it("marca o saldo previsto negativo e mostra só os pendentes quando nada venceu", async () => {
        resposta = { ...resumo, aPagar: { valor: 50000, quantidade: 7, emAtraso: 0 } };
        const { result } = renderHook(() => useTelaInicial());

        await waitFor(() => expect(result.current.resumo).not.toBeNull());
        expect(result.current.totais.saldoPrevisto.negativo).toBe(true);
        expect(result.current.totais.saldoPrevisto.valor).toMatch(/^−R\$\u00a015\.025,50$/);
        expect(result.current.totais.aPagar.selos).toEqual([{ texto: "7 pendentes", tom: "neutro" }]);
    });

    it("com erro, os totais dizem que não foi possível carregar", async () => {
        fetchMock.mockImplementationOnce(async () => ({ ok: false, json: async () => ({ data: resposta }) }));
        const { result } = renderHook(() => useTelaInicial());

        await waitFor(() => expect(result.current.erro).toBe(true));
        expect(result.current.totais).toEqual({
            aReceber: { valor: "—", texto: "Não foi possível carregar", selos: [] },
            aPagar: { valor: "—", texto: "Não foi possível carregar", selos: [] },
            saldoPrevisto: { valor: "—", texto: "Não foi possível carregar", negativo: false },
        });
    });

    it("abrirBusca abre a busca global", () => {
        const { result } = renderHook(() => useTelaInicial());

        result.current.abrirBusca();
        expect(abrirBusca).toHaveBeenCalledTimes(1);
    });

    it("busca o resumo de novo quando um lançamento é salvo", async () => {
        const { result } = renderHook(() => useTelaInicial());
        await waitFor(() => expect(result.current.resumo).not.toBeNull());
        expect(fetchMock).toHaveBeenCalledTimes(1);

        // Salvar um lançamento invalida o cache.
        await act(() => getQueryClient().invalidateQueries());

        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    });

    it("fecha a confirmação de baixa quando o Tentar de novo dá certo", async () => {
        const item = { id: 7, tipo: "despesa" as const, descricao: "Aluguel", categoria: "Fixas", valor: 3200, data: "2026-12-10", status: "pendente" as const };
        const { result } = renderHook(() => useTelaInicial());
        await waitFor(() => expect(result.current.resumo).not.toBeNull());
        fetchMock.mockImplementationOnce(async () => ({ ok: false, json: async () => ({ data: resposta }) }));

        act(() => result.current.abrirBaixa(item));
        let baixou = true;
        await act(async () => { baixou = await result.current.baixar("2026-12-15"); });
        expect(baixou).toBe(false);
        expect(result.current.itemBaixa).toMatchObject({ id: 7 });

        const tentarDeNovo = toastErro.mock.lastCall?.[1].action.onClick as () => void;
        act(() => tentarDeNovo());
        await waitFor(() => expect(result.current.itemBaixa).toBeNull());
    });
});

describe("useTelaInicial com cache", () => {
    it("abre com o resumo que o menu adiantou, sem pedir de novo", async () => {
        await prefetchTela("/", 1);

        const { result } = renderHook(() => useTelaInicial());

        expect(result.current.carregando).toBe(false);
        expect(result.current.saldoMes).toBe(22574.5);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("não avisa de um erro antigo do cache quando a tela abre e a busca nova dá certo", async () => {
        fetchMock.mockImplementationOnce(async () => ({ ok: false, json: async () => ({ data: resumo }) }));
        await prefetchTela("/", 1);

        const { result } = renderHook(() => useTelaInicial());

        await waitFor(() => expect(result.current.resumo).not.toBeNull());
        expect(toastErro).not.toHaveBeenCalled();
    });
});
