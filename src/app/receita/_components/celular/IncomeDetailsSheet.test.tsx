import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { linhaDoLancamento } from "@/lib/utils/listaLancamentos";
import { IncomeDetailsSheet } from "./IncomeDetailsSheet";

function montar(dados: Partial<ItemLista> = {}) {
    const receita: ItemLista = {
        id: 1, observacoes: "", data: "2026-12-10", descricao: "Venda de turbina",
        categoria: "Peças", valor: 4800, status: "pendente", ...dados,
    };
    const acoes = { onFechar: vi.fn(), onEditar: vi.fn(), onReceber: vi.fn(), onExcluir: vi.fn() };
    render(<IncomeDetailsSheet linha={linhaDoLancamento(receita, "2026-12-15")} {...acoes} />);
    return { ...acoes, user: userEvent.setup() };
}

describe("IncomeDetailsSheet", () => {
    it("should show an overdue receipt and offer every action", async () => {
        const { onEditar, onReceber, onExcluir, user } = montar();

        expect(screen.getByRole("dialog", { name: "Venda de turbina" })).toBeVisible();
        expect(screen.getByText("Atrasada")).toBeVisible();
        expect(screen.getByText("—")).toBeVisible();

        await user.click(screen.getByRole("button", { name: "Editar" }));
        expect(onEditar).toHaveBeenCalledOnce();
        await user.click(screen.getByRole("button", { name: "Recebi" }));
        expect(onReceber).toHaveBeenCalledOnce();
        await user.click(screen.getByRole("button", { name: "Excluir" }));
        expect(onExcluir).toHaveBeenCalledOnce();
    });

    it("should hide the receive action for a receipt already received", () => {
        montar({ status: "pago" });

        expect(screen.getByText("Recebido")).toBeVisible();
        expect(screen.queryByRole("button", { name: "Recebi" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Editar" })).toBeVisible();
    });
});
