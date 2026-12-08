import { createElement, type ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { linhaDoLancamento } from "@/lib/utils/listaLancamentos";
import { useTelaLancamentosCelular } from "./useTelaLancamentosCelular";

const item: ItemLista = {
    id: 1, data: "2026-12-15", descricao: "Fornecedor Bosch", categoria: "Peças",
    valor: 2870, status: "pendente", observacoes: "",
};
const outro: ItemLista = { ...item, id: 2, descricao: "Aluguel" };

function renderTela(sobrescrever: Partial<Parameters<typeof useTelaLancamentosCelular>[0]> = {}) {
    return renderHook(() => useTelaLancamentosCelular({
        ordem: "hoje", filtroCategoria: "todas", setOrdem: vi.fn(), setFiltroCategoria: vi.fn(),
        limparFiltros: vi.fn(), editar: vi.fn(), erro: false, carregando: false, itens: [item, outro], resumo: null,
        periodo: { de: "2026-12", ate: "2026-12" }, page: 1, totalPaginas: 1,
        baixar: vi.fn(async () => true), excluir: vi.fn(async () => true),
        ...sobrescrever,
    }, "despesa"), {
        wrapper: function SearchProvider({ children }: { children: ReactNode }) {
            return createElement(ContextoBusca.Provider, { value: { abrir: vi.fn() } }, children);
        },
    });
}

it("should close the entry details when opening the edit form", () => {
    const linha = linhaDoLancamento(item, "2026-12-15");
    const editar = vi.fn();
    const { result } = renderTela({ editar });

    act(() => result.current.abrirConta(linha));
    expect(result.current.folha).toEqual({ tipo: "conta", linha });

    act(() => result.current.editar(item));
    expect(result.current.folha).toBeNull();
    expect(editar).toHaveBeenCalledExactlyOnceWith(item);
});

it.each([
    ["payment", "abrirBaixa", (tela: ReturnType<typeof useTelaLancamentosCelular>) => tela.baixar(item, "2026-12-15")],
    ["deletion", "abrirExclusao", (tela: ReturnType<typeof useTelaLancamentosCelular>) => tela.excluir(item)],
] as const)("should close the %s sheet of the entry when a later retry succeeds", (_, abrir, confirmar) => {
    let fecharConfirmacao: (() => void) | undefined;
    const guardar = vi.fn(async (...args: unknown[]) => {
        fecharConfirmacao = args.at(-1) as () => void;
        return false;
    });
    const { result } = renderTela({ baixar: guardar, excluir: guardar });

    act(() => result.current[abrir](item));
    act(() => void confirmar(result.current));
    expect(result.current.folha).toEqual({ tipo: abrir === "abrirBaixa" ? "baixa" : "exclusao", item });

    act(() => fecharConfirmacao?.());
    expect(result.current.folha).toBeNull();
});

it("should keep another entry's sheet open when a retry succeeds", () => {
    let fecharConfirmacao: (() => void) | undefined;
    const baixar = vi.fn(async (_item: ItemLista, _data: string, fechar?: () => void) => {
        fecharConfirmacao = fechar;
        return false;
    });
    const { result } = renderTela({ baixar });

    act(() => result.current.abrirBaixa(item));
    act(() => void result.current.baixar(item, "2026-12-15"));
    act(() => result.current.abrirBaixa(outro));
    act(() => fecharConfirmacao?.());
    expect(result.current.folha).toEqual({ tipo: "baixa", item: outro });
});

it("should keep the deletion sheet of the same entry open when a payment retry succeeds", () => {
    let fecharConfirmacao: (() => void) | undefined;
    const baixar = vi.fn(async (_item: ItemLista, _data: string, fechar?: () => void) => {
        fecharConfirmacao = fechar;
        return false;
    });
    const { result } = renderTela({ baixar });

    act(() => result.current.abrirBaixa(item));
    act(() => void result.current.baixar(item, "2026-12-15"));
    act(() => result.current.abrirExclusao(item));
    act(() => fecharConfirmacao?.());
    expect(result.current.folha).toEqual({ tipo: "exclusao", item });
});

