import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ResumoReceitas } from "@/lib/types/receitaLista.types";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { useReceitaDesktop } from "./useReceitaDesktop";

const zero = { quantidade: 0, valor: 0 };
const resumo: ResumoReceitas = {
    periodo: { total: 0, recebido: 0, aReceber: 0, quantidade: 0, media: 0 },
    porCategoria: [],
    comparacao: { recebido: 1200, recebidoAnterior: 1000 },
    seisMeses: [{ mes: "2026-11", recebido: 1000 }, { mes: "2026-12", recebido: 1200 }],
    contagem: { todos: 0, recebido: 0, pendente: 0 },
    atrasadas: { quantidade: 0, valor: 0, porMes: [] },
    encontradas: zero,
    blocos: { hoje: zero, proximas: zero, anteriores: zero },
};
const receita: ReceitaDadosUI = {
    id: 3, usuarioId: 1, descricao: "Revisão", categoria: "Serviços", valor: 500, status: "Pendente", data: "2026-12-10",
};

function montar(parcial: { erro?: boolean; periodo?: { de: string; ate: string } } = {}) {
    const tela = {
        periodo: { de: "2026-12", ate: "2026-12" }, resumo, erro: false,
        receber: vi.fn().mockResolvedValue(true), excluir: vi.fn().mockResolvedValue(true), ...parcial,
    };
    const { result } = renderHook(() => useReceitaDesktop(tela));
    return { result, tela };
}

describe("useReceitaDesktop", () => {
    it("should prepare the comparison card for a single month", () => {
        const { result } = montar();

        expect(result.current.umMes).toBe(true);
        expect(result.current.comparacao).toMatchObject({ diferenca: 200, variacao: 20 });
        expect(result.current.comparacao?.barras.map(({ atual }) => atual)).toEqual([false, true]);
    });

    it("should hide the summary when loading failed", () => {
        const { result } = montar({ erro: true, periodo: { de: "2026-01", ate: "2026-03" } });

        expect(result.current.umMes).toBe(false);
        expect(result.current.resumo).toBeNull();
        expect(result.current.comparacao).toBeUndefined();
    });

    it("should receive the selected receipt on the chosen date and keep it until the modal closes", async () => {
        const { result, tela } = montar();

        act(() => result.current.selecionarParaReceber(receita));
        await act(() => result.current.confirmarRecebimento("2026-12-12"));

        expect(tela.receber).toHaveBeenCalledWith(receita, "2026-12-12");
        expect(result.current.paraReceber).toBe(receita);
        act(() => result.current.mudarRecebimentoAberto(false));
        expect(result.current.paraReceber).toBeNull();
    });

    it("should delete the selected receipt as an entry and forget it when the modal closes", async () => {
        const { result, tela } = montar();

        act(() => result.current.selecionarParaExcluir(receita));
        expect(result.current.lancamentoParaExcluir).toMatchObject({ id: 3, tipo: "receita", status: "pendente" });
        await act(() => result.current.confirmarExclusao());

        expect(tela.excluir).toHaveBeenCalledWith(receita);
        act(() => result.current.mudarExclusaoAberta(false));
        expect(result.current.lancamentoParaExcluir).toBeNull();
    });
});
