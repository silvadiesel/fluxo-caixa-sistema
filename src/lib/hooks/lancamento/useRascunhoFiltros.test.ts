import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Categoria } from "@/lib/hooks/useCategorias";
import { useRascunhoFiltros } from "./useRascunhoFiltros";

const categorias: Categoria[] = ["Serviços", "Venda de peças", "Aluguel"].map((nome, i) => ({
    id: i + 1, nome, natureza: "receita", ativo: true, usuarioId: 1, dreGrupo: "RECEITA_BRUTA",
}));

describe("useRascunhoFiltros", () => {
    it("should start from the applied order and category with every category visible", () => {
        const { result } = renderHook(() => useRascunhoFiltros("novas", "Aluguel", categorias));

        expect(result.current.ordemEscolhida).toBe("novas");
        expect(result.current.categoriaEscolhida).toBe("Aluguel");
        expect(result.current.visiveis).toEqual(categorias);
    });

    it("should find categories ignoring accents, case and surrounding spaces", () => {
        const { result } = renderHook(() => useRascunhoFiltros("hoje", "todas", categorias));

        act(() => result.current.setBusca("  SERVICO "));
        expect(result.current.visiveis.map(({ nome }) => nome)).toEqual(["Serviços"]);

        act(() => result.current.setBusca("xyz"));
        expect(result.current.visiveis).toEqual([]);
    });
});
