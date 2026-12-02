import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import dayjs from "@/lib/config/dayjs.config";
import type { Lancamento } from "@/lib/types/lancamento.types";
import { useLancamentoForm } from "./useLancamentoForm";

const mocks = vi.hoisted(() => ({
    toastSuccess: vi.fn(),
    toastError: vi.fn(),
}));

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" } }),
}));

vi.mock("sonner", () => ({
    toast: { success: mocks.toastSuccess, error: mocks.toastError },
}));

const fetchMock = vi.fn();

function respostaOk(data: unknown = { id: 1 }) {
    return { ok: true, json: async () => ({ data }) };
}

function corpoDa(chamada: number) {
    return JSON.parse(fetchMock.mock.calls[chamada][1].body);
}

const despesaSalva: Lancamento = {
    id: 7,
    tipo: "despesa",
    descricao: "Conta de luz",
    categoria: "Energia",
    valor: 250.5,
    data: "2026-11-10",
    status: "pago",
    observacoes: "Pago no Pix",
};

beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(respostaOk());
    vi.stubGlobal("fetch", fetchMock);
    mocks.toastSuccess.mockClear();
    mocks.toastError.mockClear();
});

describe("useLancamentoForm", () => {
    it("começa pendente, na data recebida", () => {
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "receita", dataInicial: "2026-12-15", onSalvo: vi.fn() }),
        );

        expect(result.current.status).toBe("pendente");
        expect(result.current.data).toBe("2026-12-15");
        expect(result.current.valor).toBe("");
        expect(result.current.observacaoAberta).toBe(false);
    });

    it("começa hoje quando não recebe data", () => {
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "receita", onSalvo: vi.fn() }),
        );

        expect(result.current.data).toBe(dayjs().format("YYYY-MM-DD"));
    });

    it.each([
        ["vazio", "", "Venda"],
        ["zero", "0", "Venda"],
        ["com descrição vazia", "100", "  "],
    ])("não salva com valor %s", async (_, valor, descricao) => {
        const onSalvo = vi.fn();
        const { result } = renderHook(() => useLancamentoForm({ tipo: "receita", onSalvo }));

        act(() => {
            result.current.setValor(valor);
            result.current.setDescricao(descricao);
            result.current.setCategoria("Serviços");
        });
        let salvou = true;
        await act(async () => {
            salvou = await result.current.salvar();
        });

        expect(salvou).toBe(false);
        expect(Object.keys(result.current.erros).length).toBeGreaterThan(0);
        expect(fetchMock).not.toHaveBeenCalled();
        expect(onSalvo).not.toHaveBeenCalled();
    });

    it("só deixa parcelar com valor, descrição e categoria preenchidos", () => {
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "despesa", onSalvo: vi.fn() }),
        );

        expect(result.current.podeParcelar).toBe(false);
        act(() => result.current.setValor("300"));
        expect(result.current.podeParcelar).toBe(false);
        act(() => result.current.setDescricao("Peças"));
        expect(result.current.podeParcelar).toBe(false);
        act(() => result.current.setCategoria("Peças e insumos"));
        expect(result.current.podeParcelar).toBe(true);
    });

    it("salva cada parcela como um lançamento com (n/N) na descrição", async () => {
        const onSalvo = vi.fn();
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "receita", dataInicial: "2026-12-15", onSalvo }),
        );

        act(() => {
            result.current.setValor("300");
            result.current.setDescricao("X");
            result.current.setCategoria("Serviços");
        });
        act(() => result.current.parcelas.alternar());
        act(() => result.current.parcelas.definirNumero("3"));
        let salvou = false;
        await act(async () => {
            salvou = await result.current.salvar();
        });

        expect(salvou).toBe(true);
        expect(fetchMock).toHaveBeenCalledTimes(3);
        for (let i = 0; i < 3; i++) {
            expect(fetchMock.mock.calls[i][0]).toBe("/api/receitaApi");
            expect(fetchMock.mock.calls[i][1].method).toBe("POST");
        }
        expect([0, 1, 2].map((i) => corpoDa(i).descricao)).toEqual(["X (1/3)", "X (2/3)", "X (3/3)"]);
        expect([0, 1, 2].map((i) => corpoDa(i).data)).toEqual([
            "2026-12-15",
            "2027-01-15",
            "2027-02-15",
        ]);
        expect(corpoDa(0)).toMatchObject({
            valor: 100,
            categoria: "Serviços",
            status: "pendente",
            usuarioId: 1,
        });
        expect(mocks.toastSuccess).toHaveBeenCalledWith(
            "3 receitas parceladas adicionadas com sucesso!",
            { description: "3 parcelas foram cadastradas." },
        );
        expect(onSalvo).toHaveBeenCalledOnce();
    });

    it("avisa quantas parcelas foram salvas quando uma falha, e fecha para recarregar", async () => {
        fetchMock
            .mockResolvedValueOnce(respostaOk())
            .mockResolvedValueOnce({ ok: false, json: async () => ({ error: "Dados inválidos" }) })
            .mockResolvedValueOnce(respostaOk());
        const onSalvo = vi.fn();
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "receita", dataInicial: "2026-12-15", onSalvo }),
        );

        act(() => {
            result.current.setValor("300");
            result.current.setDescricao("X");
            result.current.setCategoria("Serviços");
        });
        act(() => result.current.parcelas.alternar());
        act(() => result.current.parcelas.definirNumero("3"));
        await act(async () => {
            await result.current.salvar();
        });

        expect(fetchMock).toHaveBeenCalledTimes(3);
        expect(mocks.toastError).toHaveBeenCalledWith("2 de 3 parcelas salvas", expect.anything());
        expect(mocks.toastSuccess).not.toHaveBeenCalled();
        expect(onSalvo).toHaveBeenCalledOnce();
    });

    it("não fecha nem mostra sucesso quando nenhuma parcela é salva", async () => {
        fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
        vi.spyOn(console, "error").mockImplementation(() => {});
        const onSalvo = vi.fn();
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "receita", dataInicial: "2026-12-15", onSalvo }),
        );

        act(() => {
            result.current.setValor("300");
            result.current.setDescricao("X");
            result.current.setCategoria("Serviços");
        });
        act(() => result.current.parcelas.alternar());
        act(() => result.current.parcelas.definirNumero("3"));
        await act(async () => {
            await result.current.salvar();
        });

        expect(mocks.toastSuccess).not.toHaveBeenCalled();
        expect(mocks.toastError).toHaveBeenCalledWith("0 de 3 parcelas salvas", {
            description: "Não foi possível conectar ao servidor.",
        });
        expect(onSalvo).not.toHaveBeenCalled();
    });

    it("lê o valor em pt-BR: ponto é milhar", async () => {
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "despesa", dataInicial: "2026-12-02", onSalvo: vi.fn() }),
        );

        act(() => {
            result.current.setValor("3.600");
            result.current.setDescricao("Retífica");
            result.current.setCategoria("Serviços");
        });
        await act(async () => {
            await result.current.salvar();
        });

        expect(corpoDa(0).valor).toBe(3600);
    });

    it("cria um lançamento só com POST quando não há parcelas", async () => {
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "despesa", dataInicial: "2026-12-02", onSalvo: vi.fn() }),
        );

        act(() => {
            result.current.setValor("1.280,50");
            result.current.setDescricao("Filtros");
            result.current.setCategoria("Peças e insumos");
            result.current.setStatus("pago");
        });
        await act(async () => {
            await result.current.salvar();
        });

        expect(fetchMock).toHaveBeenCalledOnce();
        expect(fetchMock.mock.calls[0][0]).toBe("/api/despesaApi");
        expect(corpoDa(0)).toMatchObject({
            descricao: "Filtros",
            valor: 1280.5,
            data: "2026-12-02",
            status: "pago",
        });
        expect(mocks.toastSuccess).toHaveBeenCalledWith("Despesa adicionada com sucesso!", {
            description: "A despesa foi cadastrada.",
        });
    });

    it("edita com PATCH no endereço do lançamento", async () => {
        const onSalvo = vi.fn();
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "despesa", lancamento: despesaSalva, onSalvo }),
        );

        expect(result.current.descricao).toBe("Conta de luz");
        expect(result.current.status).toBe("pago");
        act(() => result.current.setDescricao("Conta de luz de novembro"));
        await act(async () => {
            await result.current.salvar();
        });

        expect(fetchMock).toHaveBeenCalledOnce();
        expect(fetchMock.mock.calls[0][0]).toBe("/api/despesaApi/7");
        expect(fetchMock.mock.calls[0][1].method).toBe("PATCH");
        expect(corpoDa(0)).toMatchObject({
            descricao: "Conta de luz de novembro",
            valor: 250.5,
            data: "2026-11-10",
            status: "pago",
            observacoes: "Pago no Pix",
        });
        expect(mocks.toastSuccess).toHaveBeenCalledWith("Despesa atualizada com sucesso!", {
            description: "As alterações foram salvas.",
        });
        expect(onSalvo).toHaveBeenCalledOnce();
    });

    it("mostra o erro da API e não fecha", async () => {
        fetchMock.mockResolvedValue({ ok: false, json: async () => ({ error: "Dados inválidos" }) });
        const onSalvo = vi.fn();
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "despesa", lancamento: despesaSalva, onSalvo }),
        );

        let salvou = true;
        await act(async () => {
            salvou = await result.current.salvar();
        });

        expect(salvou).toBe(false);
        expect(mocks.toastError).toHaveBeenCalledWith("Dados inválidos", {
            description: "Verifique os dados e tente novamente.",
        });
        expect(onSalvo).not.toHaveBeenCalled();
    });

    it("com erro 500 sem JSON, avisa que o servidor falhou, não que a rede caiu", async () => {
        const html500 = { ok: false, status: 500, json: async () => JSON.parse("<!DOCTYPE html>") };
        fetchMock.mockResolvedValue(html500);
        vi.spyOn(console, "error").mockImplementation(() => {});
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "despesa", lancamento: despesaSalva, onSalvo: vi.fn() }),
        );

        await act(async () => {
            await result.current.salvar();
        });

        expect(mocks.toastError).toHaveBeenCalledWith("Falha ao salvar a despesa.", {
            description: "Verifique os dados e tente novamente.",
        });
        expect(mocks.toastError).not.toHaveBeenCalledWith("Erro de rede ao salvar a despesa.", expect.anything());
    });

    it("nas parcelas, um erro 500 sem JSON não interrompe as seguintes nem vira erro de conexão", async () => {
        fetchMock
            .mockResolvedValueOnce(respostaOk())
            .mockResolvedValueOnce({ ok: false, status: 500, json: async () => JSON.parse("<!DOCTYPE html>") })
            .mockResolvedValueOnce(respostaOk());
        vi.spyOn(console, "error").mockImplementation(() => {});
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "receita", dataInicial: "2026-12-15", onSalvo: vi.fn() }),
        );

        act(() => {
            result.current.setValor("300");
            result.current.setDescricao("X");
            result.current.setCategoria("Serviços");
        });
        act(() => result.current.parcelas.alternar());
        act(() => result.current.parcelas.definirNumero("3"));
        await act(async () => {
            await result.current.salvar();
        });

        expect(fetchMock).toHaveBeenCalledTimes(3);
        expect(mocks.toastError).toHaveBeenCalledWith("2 de 3 parcelas salvas", {
            description: "Verifique os dados e tente novamente.",
        });
    });

    it("avisa quando a rede falha", async () => {
        fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
        vi.spyOn(console, "error").mockImplementation(() => {});
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "receita", lancamento: { ...despesaSalva, tipo: "receita" }, onSalvo: vi.fn() }),
        );

        await act(async () => {
            await result.current.salvar();
        });

        expect(mocks.toastError).toHaveBeenCalledWith("Erro de rede ao salvar a receita.", {
            description: "Não foi possível conectar ao servidor.",
        });
        expect(result.current.enviando).toBe(false);
    });

    it("abre a observação na edição de um lançamento que tem uma", () => {
        const comObservacao = renderHook(() =>
            useLancamentoForm({ tipo: "despesa", lancamento: despesaSalva, onSalvo: vi.fn() }),
        );
        const semObservacao = renderHook(() =>
            useLancamentoForm({
                tipo: "despesa",
                lancamento: { ...despesaSalva, observacoes: null },
                onSalvo: vi.fn(),
            }),
        );
        const novo = renderHook(() => useLancamentoForm({ tipo: "despesa", onSalvo: vi.fn() }));

        expect(comObservacao.result.current.observacaoAberta).toBe(true);
        expect(semObservacao.result.current.observacaoAberta).toBe(false);
        expect(novo.result.current.observacaoAberta).toBe(false);
        act(() => novo.result.current.abrirObservacao());
        expect(novo.result.current.observacaoAberta).toBe(true);
    });

    it("limita o número de parcelas a 60", () => {
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "receita", onSalvo: vi.fn() }),
        );

        act(() => {
            result.current.setValor("600");
            result.current.setDescricao("X");
            result.current.setCategoria("Serviços");
        });
        act(() => result.current.parcelas.alternar());
        act(() => result.current.parcelas.definirNumero("90"));

        expect(result.current.parcelas.numero).toBe("60");
        expect(result.current.parcelas.lista).toHaveLength(60);
    });
});
