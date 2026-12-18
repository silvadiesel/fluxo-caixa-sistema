import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Categoria } from "@/lib/hooks/useCategorias";
import { FiltersSheet } from "./FiltersSheet";

const categorias: Categoria[] = [
    { id: 1, nome: "Serviços", natureza: "receita", ativo: true, usuarioId: 1, dreGrupo: "RECEITA_BRUTA" },
    { id: 2, nome: "Peças", natureza: "receita", ativo: true, usuarioId: 1, dreGrupo: "RECEITA_BRUTA" },
];

function montar() {
    const acoes = { onFechar: vi.fn(), onLimpar: vi.fn(), onAplicar: vi.fn() };
    render(<FiltersSheet ordem="novas" categoria="Peças" categorias={categorias} {...acoes} />);
    return { ...acoes, user: userEvent.setup() };
}

describe("FiltersSheet", () => {
    it("should start from the applied order and category", async () => {
        const { onAplicar, user } = montar();

        expect(screen.getByRole("button", { name: "Mais novas", pressed: true })).toBeVisible();
        expect(screen.getByRole("button", { name: "Peças", pressed: true })).toBeVisible();
        expect(screen.getByRole("button", { name: "Hoje primeiro", pressed: false })).toBeVisible();

        await user.click(screen.getByRole("button", { name: "Ver lançamentos" }));
        expect(onAplicar).toHaveBeenCalledWith("novas", "Peças");
    });

    it("should tell when no category matches the search", async () => {
        const { user } = montar();

        await user.type(screen.getByRole("searchbox", { name: "Buscar categoria" }), "pneu");
        expect(screen.getByText("Nenhuma categoria encontrada.")).toBeVisible();
        expect(screen.getByRole("button", { name: "Todas" })).toBeVisible();
    });

    it("should clear the filters", async () => {
        const { onLimpar, onAplicar, user } = montar();

        await user.click(screen.getByRole("button", { name: "Limpar" }));
        expect(onLimpar).toHaveBeenCalledOnce();
        expect(onAplicar).not.toHaveBeenCalled();
    });
});
