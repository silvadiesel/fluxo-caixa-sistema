import { act, cleanup, render, renderHook, screen } from "@testing-library/react";
import { createElement } from "react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/AppToaster";
import dayjs from "@/lib/config/dayjs.config";
import type { Lancamento } from "@/lib/types/lancamento.types";
import { formatarValor } from "@/lib/utils/lancamento";
import { useLancamentoForm } from "./useLancamentoForm";

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" } }),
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
    render(createElement(AppToaster));
});

afterEach(() => {
    cleanup();
    for (const aviso of toast.getToasts()) toast.dismiss(aviso.id);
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

    it("começa um lançamento novo a partir de um modelo", () => {
        const { result } = renderHook(() =>
            useLancamentoForm({
                tipo: "despesa",
                dataInicial: "2026-12-05",
                modelo: { descricao: "Contador", categoria: "Contador", valor: 800 },
                onSalvo: vi.fn(),
            }),
        );

        expect(result.current.descricao).toBe("Contador");
        expect(result.current.categoria).toBe("Contador");
        expect(result.current.valor).toBe(formatarValor(800));
        expect(result.current.data).toBe("2026-12-05");
        expect(result.current.status).toBe("pendente");
        expect(result.current.editando).toBe(false);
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

    it("should save each installment as an entry and show the total saved", async () => {
        const onSalvo = vi.fn();
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "receita", dataInicial: "2026-12-15", onSalvo }),
        );

        act(() => {
            result.current.setValor("400");
            result.current.setDescricao("X");
            result.current.setCategoria("Serviços");
        });
        act(() => result.current.parcelas.alternar());
        act(() => result.current.parcelas.definirNumero("4"));
        let salvou = false;
        await act(async () => {
            salvou = await result.current.salvar();
        });

        expect(salvou).toBe(true);
        expect(fetchMock).toHaveBeenCalledTimes(4);
        for (let i = 0; i < 4; i++) {
            expect(fetchMock.mock.calls[i][0]).toBe("/api/receitaApi");
            expect(fetchMock.mock.calls[i][1].method).toBe("POST");
        }
        expect([0, 1, 2, 3].map((i) => corpoDa(i).descricao)).toEqual(["X (1/4)", "X (2/4)", "X (3/4)", "X (4/4)"]);
        expect([0, 1, 2, 3].map((i) => corpoDa(i).data)).toEqual([
            "2026-12-15",
            "2027-01-15",
            "2027-02-15",
            "2027-03-15",
        ]);
        expect(corpoDa(0)).toMatchObject({
            valor: 100,
            categoria: "Serviços",
            status: "pendente",
            usuarioId: 1,
        });
        expect(await screen.findByText("4 parcelas adicionadas")).toBeInTheDocument();
        expect(onSalvo).toHaveBeenCalledOnce();
    });

    it.each([
        ["100", [33.34, 33.33, 33.33]],
        ["1.500,50", [500.17, 500.17, 500.16]],
    ])("should split %s into installments that add up to the total", async (total, valores) => {
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "receita", dataInicial: "2026-12-15", onSalvo: vi.fn() }),
        );

        act(() => {
            result.current.setValor(total);
            result.current.setDescricao("X");
            result.current.setCategoria("Serviços");
        });
        act(() => result.current.parcelas.alternar());
        act(() => result.current.parcelas.definirNumero("3"));
        await act(async () => {
            await result.current.salvar();
        });

        expect([0, 1, 2].map((i) => corpoDa(i).valor)).toEqual(valores);
    });

    it("should report the unsaved installment and close after a partial save", async () => {
        fetchMock
            .mockResolvedValueOnce(respostaOk())
            .mockResolvedValueOnce(respostaOk())
            .mockResolvedValueOnce(respostaOk())
            .mockResolvedValueOnce({ ok: false, json: async () => ({ error: "Dados inválidos" }) });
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
        act(() => result.current.parcelas.definirNumero("4"));
        await act(async () => {
            await result.current.salvar();
        });

        expect(fetchMock).toHaveBeenCalledTimes(4);
        expect(await screen.findByText("3 de 4 parcelas salvas")).toBeInTheDocument();
        expect(screen.getByText("A parcela 4/4 ficou de fora.")).toBeInTheDocument();
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
        expect(onSalvo).toHaveBeenCalledOnce();
    });

    it("should keep the form open when the network fails before any installment is saved", async () => {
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

        expect(await screen.findByText("Sem conexão com a internet")).toBeInTheDocument();
        expect(screen.getByText("A receita não foi salva.")).toBeInTheDocument();
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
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

    it.each(["despesa", "receita"] as const)("should create a %s entry with POST and show its confirmation", async (tipo) => {
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo, dataInicial: "2026-12-02", onSalvo: vi.fn() }),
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
        expect(fetchMock.mock.calls[0][0]).toBe(`/api/${tipo}Api`);
        expect(corpoDa(0)).toMatchObject({
            descricao: "Filtros",
            valor: 1280.5,
            data: "2026-12-02",
            status: "pago",
        });
        const mensagem = tipo === "receita" ? "Receita adicionada" : "Despesa adicionada";
        expect(await screen.findByText(mensagem)).toBeInTheDocument();
    });

    it("should save edits with PATCH and confirm that the changes were saved", async () => {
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
        expect(await screen.findByText("Alterações salvas")).toBeInTheDocument();
        expect(onSalvo).toHaveBeenCalledOnce();
    });

    it("should show a save error and keep the form open", async () => {
        fetchMock.mockResolvedValue({ ok: false, json: async () => ({ error: "Dados inválidos" }) });
        const onSalvo = vi.fn();
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "receita", lancamento: { ...despesaSalva, tipo: "receita" }, onSalvo }),
        );

        let salvou = true;
        await act(async () => {
            salvou = await result.current.salvar();
        });

        expect(salvou).toBe(false);
        expect(await screen.findByText("Não deu para salvar a receita")).toBeInTheDocument();
        expect(screen.getByText("Nada foi salvo. Tente de novo.")).toBeInTheDocument();
        expect(onSalvo).not.toHaveBeenCalled();
    });

    it("should show a save error for an HTML server response", async () => {
        const html500 = { ok: false, status: 500, json: async () => JSON.parse("<!DOCTYPE html>") };
        fetchMock.mockResolvedValue(html500);
        vi.spyOn(console, "error").mockImplementation(() => {});
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "despesa", lancamento: despesaSalva, onSalvo: vi.fn() }),
        );

        await act(async () => {
            await result.current.salvar();
        });

        expect(await screen.findByText("Não deu para salvar a despesa")).toBeInTheDocument();
        expect(screen.getByText("Nada foi salvo. Tente de novo.")).toBeInTheDocument();
    });

    it("should keep saving subsequent installments after an HTML server response", async () => {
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
        expect(await screen.findByText("2 de 3 parcelas salvas")).toBeInTheDocument();
        expect(screen.getByText("A parcela 2/3 ficou de fora.")).toBeInTheDocument();
    });

    it("should show a connection error when the request fails", async () => {
        fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
        vi.spyOn(console, "error").mockImplementation(() => {});
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "receita", lancamento: { ...despesaSalva, tipo: "receita" }, onSalvo: vi.fn() }),
        );

        await act(async () => {
            await result.current.salvar();
        });

        expect(await screen.findByText("Sem conexão com a internet")).toBeInTheDocument();
        expect(screen.getByText("A receita não foi salva.")).toBeInTheDocument();
        expect(result.current.enviando).toBe(false);
    });

    it("should delete the entry, confirm it and finish only after the deletion", async () => {
        fetchMock.mockResolvedValue({ ok: true });
        const onSalvo = vi.fn();
        const { result } = renderHook(() => useLancamentoForm({ tipo: "despesa", lancamento: despesaSalva, onSalvo }));

        let excluiu = false;
        await act(async () => {
            excluiu = await result.current.excluir();
        });

        expect(excluiu).toBe(true);
        expect(fetchMock).toHaveBeenCalledWith("/api/despesaApi/7", { method: "DELETE" });
        expect(await screen.findByText("Despesa excluída")).toBeInTheDocument();
        expect(onSalvo).toHaveBeenCalledOnce();
    });

    it.each([
        ["the server refuses", () => fetchMock.mockResolvedValue({ ok: false, status: 500 })],
        ["the network fails", () => fetchMock.mockRejectedValue(new TypeError("Failed to fetch"))],
    ])("should keep the receipt and allow a new attempt when %s", async (_, falhar) => {
        falhar();
        const onSalvo = vi.fn();
        const { result } = renderHook(() =>
            useLancamentoForm({ tipo: "receita", lancamento: { ...despesaSalva, tipo: "receita" }, onSalvo }),
        );

        let excluiu = true;
        await act(async () => {
            excluiu = await result.current.excluir();
        });

        expect(excluiu).toBe(false);
        expect(await screen.findByText("Não deu para excluir a receita")).toBeInTheDocument();
        expect(screen.getByText("Ela continua na lista.")).toBeInTheDocument();
        expect(onSalvo).not.toHaveBeenCalled();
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
