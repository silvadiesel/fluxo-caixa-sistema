import { createElement, type ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { linhaDoLancamento } from "@/lib/utils/listaLancamentos";
import { useTelaLancamentosCelular } from "./useTelaLancamentosCelular";

it("should close the entry details when opening the edit form", () => {
    const item: ItemLista = {
        id: 1, data: "2026-12-15", descricao: "Fornecedor Bosch", categoria: "Peças",
        valor: 2870, status: "pendente", observacoes: "",
    };
    const linha = linhaDoLancamento(item, "2026-12-15");
    const editar = vi.fn();
    const { result } = renderHook(() => useTelaLancamentosCelular({
        ordem: "hoje", filtroCategoria: "todas", setOrdem: vi.fn(), setFiltroCategoria: vi.fn(),
        limparFiltros: vi.fn(), editar, erro: false, carregando: false, itens: [item], resumo: null,
        periodo: { de: "2026-12", ate: "2026-12" }, page: 1, totalPaginas: 1,
    }), {
        wrapper: function SearchProvider({ children }: { children: ReactNode }) {
            return createElement(ContextoBusca.Provider, { value: { abrir: vi.fn() } }, children);
        },
    });

    act(() => result.current.abrirConta(linha));
    expect(result.current.folha).toEqual({ tipo: "conta", linha });

    act(() => result.current.editar(item));
    expect(result.current.folha).toBeNull();
    expect(editar).toHaveBeenCalledExactlyOnceWith(item);
});
