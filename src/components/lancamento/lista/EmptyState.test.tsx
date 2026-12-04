import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EmptyState } from "./EmptyState";

function montar(temFiltro: boolean) {
    const acoes = { onLimparFiltros: vi.fn(), onNova: vi.fn() };
    render(<EmptyState temFiltro={temFiltro} textoVazio="Nenhuma receita neste período."
        textoFiltro="Nenhuma receita com esses filtros." rotuloNovo="+ Nova receita" {...acoes} />);
    return acoes;
}

describe("EmptyState", () => {
    it("should explain that no receipt matches the filters and offer to clear them", async () => {
        const { onLimparFiltros, onNova } = montar(true);

        expect(screen.getByText("Nenhuma receita com esses filtros.")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
        expect(onLimparFiltros).toHaveBeenCalledOnce();
        expect(onNova).not.toHaveBeenCalled();
    });

    it("should offer a new receipt when the period has none", async () => {
        const { onLimparFiltros, onNova } = montar(false);

        expect(screen.getByText("Nenhuma receita neste período.")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "+ Nova receita" }));
        expect(onNova).toHaveBeenCalledOnce();
        expect(onLimparFiltros).not.toHaveBeenCalled();
    });
});
