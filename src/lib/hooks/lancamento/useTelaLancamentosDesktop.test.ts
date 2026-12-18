import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ItemLista, ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { useTelaLancamentosDesktop } from "./useTelaLancamentosDesktop";

const zero = { quantidade: 0, valor: 0 };
const resumo: ResumoLancamentos = {
    periodo: { total: 0, pago: 0, pendente: 0, quantidade: 0, media: 0 },
    porCategoria: [],
    comparacao: { pago: 1200, pagoAnterior: 1000 },
    seisMeses: [{ mes: "2026-11", pago: 1000 }, { mes: "2026-12", pago: 1200 }],
    contagem: { todos: 0, pago: 0, pendente: 0 },
    atrasadas: { quantidade: 0, valor: 0, porMes: [] },
    encontradas: zero,
    blocos: { hoje: zero, proximas: zero, anteriores: zero },
};
const receita: ItemLista = {
    id: 3, observacoes: "", descricao: "Revisão", categoria: "Serviços", valor: 500, status: "pendente", data: "2026-12-10",
};

function montar(parcial: { erro?: boolean; periodo?: { de: string; ate: string } } = {}) {
    const tela = {
        periodo: { de: "2026-12", ate: "2026-12" }, resumo, erro: false,
        baixar: vi.fn().mockResolvedValue(true), excluir: vi.fn().mockResolvedValue(true), ...parcial,
    };
    const { result } = renderHook(() => useTelaLancamentosDesktop("receita", tela));
    return { result, tela };
}

describe("useTelaLancamentosDesktop", () => {
    it("should prepare the comparison card for a single month", () => {
        const { result } = montar();

        expect(result.current.umMes).toBe(true);
        expect(result.current.comparacao).toMatchObject({ diferenca: 200, variacao: 20 });
        expect(result.current.comparacao?.barras.map(({ atual }) => atual)).toEqual([false, true]);
    });

    it("should hand the category card its five largest categories", () => {
        const porCategoria = ["Serviços", "Peças", "Óleo", "Filtros", "Pneus", "Fretes"]
            .map((categoria, i) => ({ categoria, valor: 6000 - i * 1000, valorAnterior: 0 }));
        const { result } = renderHook(() => useTelaLancamentosDesktop("receita", {
            periodo: { de: "2026-12", ate: "2026-12" }, resumo: { ...resumo, porCategoria }, erro: false,
            baixar: vi.fn(), excluir: vi.fn(),
        }));

        expect(result.current.categorias?.map(({ categoria }) => categoria)).toEqual(["Serviços", "Peças", "Óleo", "Filtros", "Pneus"]);
    });

    it("should hide the summary when loading failed", () => {
        const { result } = montar({ erro: true, periodo: { de: "2026-01", ate: "2026-03" } });

        expect(result.current.umMes).toBe(false);
        expect(result.current.resumo).toBeNull();
        expect(result.current.comparacao).toBeUndefined();
        expect(result.current.categorias).toBeUndefined();
    });

    it("should receive the selected receipt on the chosen date and keep it until the modal closes", async () => {
        const { result, tela } = montar();

        act(() => result.current.selecionarParaBaixar(receita));
        await act(() => result.current.confirmarBaixa("2026-12-12"));

        expect(tela.baixar).toHaveBeenCalledWith(receita, "2026-12-12", expect.any(Function));
        expect(result.current.paraBaixar).toBe(receita);
        act(() => result.current.mudarBaixaAberta(false));
        expect(result.current.paraBaixar).toBeNull();
    });

    it("should delete the selected receipt as an entry and forget it when the modal closes", async () => {
        const { result, tela } = montar();

        act(() => result.current.selecionarParaExcluir(receita));
        expect(result.current.lancamentoParaExcluir).toMatchObject({ id: 3, tipo: "receita", status: "pendente" });
        await act(() => result.current.confirmarExclusao());

        expect(tela.excluir).toHaveBeenCalledWith(receita, expect.any(Function));
        act(() => result.current.mudarExclusaoAberta(false));
        expect(result.current.lancamentoParaExcluir).toBeNull();
    });

    it.each([
        ["payment", "selecionarParaBaixar", "confirmarBaixa", "baixar", "paraBaixar"],
        ["deletion", "selecionarParaExcluir", "confirmarExclusao", "excluir", "lancamentoParaExcluir"],
    ] as const)("should close the %s modal when a later retry succeeds, unless another entry is open", async (_, selecionar, confirmar, acao, aberto) => {
        const { result, tela } = montar();
        tela[acao].mockResolvedValue(false);
        const outra: ItemLista = { ...receita, id: 4, descricao: "Troca de óleo" };

        act(() => result.current[selecionar](receita));
        await act(() => result.current[confirmar]("2026-12-12"));
        expect(result.current[aberto]).not.toBeNull();
        const fecharConfirmacao = tela[acao].mock.lastCall?.at(-1) as () => void;
        act(() => fecharConfirmacao());
        expect(result.current[aberto]).toBeNull();

        act(() => result.current[selecionar](outra));
        act(() => fecharConfirmacao());
        expect(result.current[aberto]).toMatchObject({ id: 4 });
    });

    it("should close the payment modal reopened for the same entry after the list reloaded", async () => {
        const { result, tela } = montar();
        tela.baixar.mockResolvedValue(false);

        act(() => result.current.selecionarParaBaixar(receita));
        await act(() => result.current.confirmarBaixa("2026-12-12"));
        const fecharConfirmacao = tela.baixar.mock.lastCall?.at(-1) as () => void;
        act(() => result.current.mudarBaixaAberta(false));
        act(() => result.current.selecionarParaBaixar({ ...receita }));
        act(() => fecharConfirmacao());

        expect(result.current.paraBaixar).toBeNull();
    });
});

