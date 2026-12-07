import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AcaoAviso } from "@/lib/utils/avisos";
import { useRelatorio } from "./useRelatorio";

const lancamento = vi.hoisted(() => ({ versao: 0 }));
const avisos = vi.hoisted(() => ({ avisoOk: vi.fn(), avisoErro: vi.fn() }));

vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo: vi.fn(), abrirEdicao: vi.fn(), versao: lancamento.versao }),
}));

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" }, isLoading: false }),
}));

vi.mock("@/lib/utils/avisos", () => avisos);

const baixarRelatorioPdf = vi.hoisted(() => vi.fn());
vi.mock("./_components/RelatorioPdf", () => ({ baixarRelatorioPdf }));

const payload = {
    dre: {
        receitaBruta: 1000,
        deducoes: { imposto: 60 },
        receitaLiquida: 940,
        custoServicos: { fornecedores: 200, servicosTerceiros: 0, fretes: 0, total: 200 },
        lucroBruto: 740,
        despesasOperacionais: {
            salarios: 300, impostoSalarios: 0, despesasPessoal: 0, contadorOutros: 0, aguaLuz: 0,
            internetTelefone: 0, despesasOficina: 0, despesasPessoais: 0, proLabore: 0, outros: [], total: 300,
        },
        resultadoOperacional: 440,
        despesasFinanceiras: { emprestimos: 0, jurosTaxas: 40, total: 40 },
        jurosPagos: 40,
        lucro: 400,
    },
    indicadores: { margemBruta: 78.72, margemOperacional: 46.81, margemLiquida: 42.55 },
    evolucaoMensal: [],
    comparacao: { receitaLiquidaAnterior: 800, dataInicial: "2026-11-01", dataFinal: "2026-11-30" },
};

const api = vi.hoisted(() => ({ falhar: false }));
const fetchMock = vi.fn(async (url: string) => {
    void url;
    return api.falhar ? new Response("erro", { status: 500 }) : Response.json(payload);
});

const urls = () => fetchMock.mock.calls.map(([url]) => url);

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-07T12:00:00-03:00"));
    lancamento.versao = 0;
    api.falhar = false;
    fetchMock.mockClear();
    avisos.avisoOk.mockClear();
    avisos.avisoErro.mockClear();
    baixarRelatorioPdf.mockReset();
    vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe("useRelatorio", () => {
    it("should load the current month and build the DRE lines", async () => {
        const { result } = renderHook(() => useRelatorio());
        expect(result.current.estado).toBe("carregando");

        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(urls()).toEqual(["/api/relatorio?dataInicial=2026-12-01&dataFinal=2026-12-31"]);
        expect(result.current.itensDre[0]).toMatchObject({ tipo: "linha", linha: { rotulo: "Receita Bruta" } });
        expect(result.current.dados?.periodo).toEqual({
            tipo: "mes-atual", dataInicial: "2026-12-01", dataFinal: "2026-12-31",
        });
        expect(result.current.cem?.fatias.at(-1)).toMatchObject({ nome: "Lucro", valor: 40 });
    });

    it("should compare the net revenue with the previous month", async () => {
        const { result } = renderHook(() => useRelatorio());
        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(result.current.comparacao).toEqual({
            variacao: { direcao: "sobe", percentual: 18 },
            rotulo: "contra novembro",
            titleDatas: "01/11/2026 a 30/11/2026",
        });
    });

    it("should fetch the last three months for the quarter", async () => {
        const { result } = renderHook(() => useRelatorio());
        await waitFor(() => expect(result.current.estado).toBe("pronto"));

        act(() => result.current.escolherPeriodo("trimestre"));
        expect(result.current.estado).toBe("carregando");
        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(urls()[1]).toBe("/api/relatorio?dataInicial=2026-10-01&dataFinal=2026-12-31");
        expect(result.current.periodo).toBe("trimestre");
    });

    it("should open the calendar without fetching for a custom period", async () => {
        const { result } = renderHook(() => useRelatorio());
        await waitFor(() => expect(result.current.estado).toBe("pronto"));

        act(() => result.current.escolherPeriodo("personalizado"));
        expect(result.current.calendarioAberto).toBe(true);
        expect(result.current.periodo).toBe("mes-atual");
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("should fetch the chosen dates and close the calendar", async () => {
        const { result } = renderHook(() => useRelatorio());
        await waitFor(() => expect(result.current.estado).toBe("pronto"));

        act(() => result.current.escolherPeriodo("personalizado"));
        act(() => result.current.gerarPersonalizado("2026-12-05", "2026-12-12"));
        expect(result.current.calendarioAberto).toBe(false);
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
        expect(urls()[1]).toBe("/api/relatorio?dataInicial=2026-12-05&dataFinal=2026-12-12");
        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(result.current.periodo).toBe("personalizado");
        expect(result.current.rotulos.botao).toBe("05/12 a 12/12/2026");
    });

    it("should confirm every successful generation", async () => {
        const { result } = renderHook(() => useRelatorio());
        await waitFor(() => expect(avisos.avisoOk).toHaveBeenCalledTimes(1));
        expect(avisos.avisoOk).toHaveBeenCalledWith("Relatório gerado com sucesso!", expect.anything());

        act(() => result.current.escolherPeriodo("ano"));
        await waitFor(() => expect(avisos.avisoOk).toHaveBeenCalledTimes(2));
    });

    it("should show the error and retry the same request", async () => {
        api.falhar = true;
        const { result } = renderHook(() => useRelatorio());
        await waitFor(() => expect(result.current.estado).toBe("erro"));
        expect(avisos.avisoOk).not.toHaveBeenCalled();
        expect(avisos.avisoErro).toHaveBeenCalledWith(
            "Não deu para gerar o relatório",
            expect.objectContaining({ acao: expect.objectContaining({ rotulo: "Tentar de novo" }) }),
        );

        api.falhar = false;
        act(() => result.current.tentarDeNovo());
        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(urls()[1]).toBe(urls()[0]);
    });

    it("should replace the error warning when the retry works", async () => {
        api.falhar = true;
        const { result } = renderHook(() => useRelatorio());
        await waitFor(() => expect(result.current.estado).toBe("erro"));
        const { id } = avisos.avisoErro.mock.calls[0][1] as { id: string };

        api.falhar = false;
        act(() => result.current.tentarDeNovo());
        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(avisos.avisoOk).toHaveBeenCalledWith("Relatório gerado com sucesso!", { id });
    });

    it("should retry from the warning action", async () => {
        api.falhar = true;
        const { result } = renderHook(() => useRelatorio());
        await waitFor(() => expect(result.current.estado).toBe("erro"));

        api.falhar = false;
        const { acao } = avisos.avisoErro.mock.calls[0][1] as { acao: AcaoAviso };
        act(() => acao.onClick());
        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(urls()[1]).toBe(urls()[0]);
    });

    it("should regenerate the current report when versao changes", async () => {
        const { result, rerender } = renderHook(() => useRelatorio());
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
        await waitFor(() => expect(result.current.estado).toBe("pronto"));

        rerender();
        expect(fetchMock).toHaveBeenCalledTimes(1);

        lancamento.versao = 1;
        rerender();
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
        expect(urls()[1]).toBe(urls()[0]);
    });

    it("should regenerate a custom period with the same dates when versao changes", async () => {
        const { result, rerender } = renderHook(() => useRelatorio());
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

        act(() => result.current.escolherPeriodo("personalizado"));
        act(() => result.current.gerarPersonalizado("2026-01-01", "2026-03-31"));
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
        await waitFor(() => expect(result.current.estado).toBe("pronto"));

        lancamento.versao = 1;
        rerender();
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
        expect(urls()[2]).toBe(urls()[1]);
        expect(urls()[2]).toContain("dataInicial=2026-01-01");
    });

    it("should download the PDF of the report on screen", async () => {
        const { result } = renderHook(() => useRelatorio());
        await waitFor(() => expect(result.current.estado).toBe("pronto"));

        await act(() => result.current.exportarPdf());
        expect(baixarRelatorioPdf).toHaveBeenCalledWith(result.current.dados);
        expect(avisos.avisoErro).not.toHaveBeenCalled();
    });

    it("should warn when the PDF fails", async () => {
        baixarRelatorioPdf.mockRejectedValue(new Error("fonte"));
        const { result } = renderHook(() => useRelatorio());
        await waitFor(() => expect(result.current.estado).toBe("pronto"));

        await act(() => result.current.exportarPdf());
        expect(avisos.avisoErro).toHaveBeenCalledWith("Não deu para gerar o PDF");
    });
});
