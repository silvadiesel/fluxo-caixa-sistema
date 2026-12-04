import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { OrdemLista } from "@/lib/types/lancamentoLista.types";
import { useFiltrosCelular } from "./useFiltrosCelular";

function montar(ordem: OrdemLista, filtroCategoria: string) {
    const tela = { ordem, filtroCategoria, setOrdem: vi.fn(), setFiltroCategoria: vi.fn(), limparFiltros: vi.fn() };
    const fechar = vi.fn();
    const { result } = renderHook(() => useFiltrosCelular(tela, fechar));
    return { result, tela, fechar };
}

describe("useFiltrosCelular", () => {
    it.each([
        ["hoje", "todas", 0],
        ["novas", "todas", 1],
        ["hoje", "Serviços", 1],
        ["antigas", "Serviços", 2],
    ] as const)("should count order %s and category %s as %i active filters", (ordem, categoria, quantidade) => {
        expect(montar(ordem, categoria).result.current.filtrosAtivos).toBe(quantidade);
    });

    it("should apply only what changed and close the sheet", () => {
        const { result, tela, fechar } = montar("novas", "todas");

        result.current.aplicarFiltros("novas", "Serviços");

        expect(tela.setOrdem).not.toHaveBeenCalled();
        expect(tela.setFiltroCategoria).toHaveBeenCalledWith("Serviços");
        expect(fechar).toHaveBeenCalledOnce();
    });

    it("should clear the filters, go back to today first and close the sheet", () => {
        const { result, tela, fechar } = montar("antigas", "Serviços");

        result.current.limparFiltros();

        expect(tela.limparFiltros).toHaveBeenCalledOnce();
        expect(tela.setOrdem).toHaveBeenCalledWith("hoje");
        expect(fechar).toHaveBeenCalledOnce();
    });

    it("should not reset the order when it is already today first", () => {
        const { result, tela } = montar("hoje", "Serviços");

        result.current.limparFiltros();
        expect(tela.setOrdem).not.toHaveBeenCalled();
    });
});
