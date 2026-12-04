import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EntryDetailsSheet } from "./EntryDetailsSheet";

function montar({ status = "Atrasada", rotuloBaixa }: { status?: string; rotuloBaixa?: string } = {}) {
    const acoes = { onFechar: vi.fn(), onEditar: vi.fn(), onBaixar: vi.fn(), onExcluir: vi.fn() };
    render(<EntryDetailsSheet rotuloTipo="Receita" titulo="Venda de turbina" valor="R$ 4.800,00"
        status={<dd>{status}</dd>} campos={[{ rotulo: "Categoria", valor: "Peças" }]} observacao=""
        rotuloBaixa={rotuloBaixa} {...acoes} />);
    return { ...acoes, user: userEvent.setup() };
}

describe("EntryDetailsSheet", () => {
    it("should show an overdue receipt and offer every action", async () => {
        const { onEditar, onBaixar, onExcluir, user } = montar({ rotuloBaixa: "Recebi" });

        expect(screen.getByRole("dialog", { name: "Venda de turbina" })).toBeVisible();
        expect(screen.getByText("Atrasada")).toBeVisible();
        expect(screen.getByText("—")).toBeVisible();

        await user.click(screen.getByRole("button", { name: "Editar" }));
        expect(onEditar).toHaveBeenCalledOnce();
        await user.click(screen.getByRole("button", { name: "Recebi" }));
        expect(onBaixar).toHaveBeenCalledOnce();
        await user.click(screen.getByRole("button", { name: "Excluir" }));
        expect(onExcluir).toHaveBeenCalledOnce();
    });

    it("should hide the receive action for a receipt already received", () => {
        montar({ status: "Recebido" });

        expect(screen.getByText("Recebido")).toBeVisible();
        expect(screen.queryByRole("button", { name: "Recebi" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Editar" })).toBeVisible();
    });
});
