import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { ConfirmReceiptSheet } from "./ConfirmReceiptSheet";

const receita: ReceitaDadosUI = {
    id: 1, usuarioId: 1, data: "2026-12-14", descricao: "Revisão de motor",
    categoria: "Serviços", valor: 4800, status: "Pendente",
};

function montar() {
    const acoes = { onFechar: vi.fn(), onConfirmar: vi.fn().mockResolvedValue(true) };
    render(<ConfirmReceiptSheet receita={receita} hoje="2026-12-15" {...acoes} />);
    return { ...acoes, user: userEvent.setup() };
}

describe("ConfirmReceiptSheet", () => {
    it("should show the receipt and confirm it as received today", async () => {
        const { onConfirmar, onFechar, user } = montar();

        expect(screen.getByText("Revisão de motor")).toBeVisible();
        expect(screen.getByText("Serviços · Ontem")).toBeVisible();
        expect(screen.getByText("R$ 4.800,00")).toBeVisible();
        expect(screen.getByRole("button", { name: "Recebida em Hoje, 15/12" })).toBeVisible();

        await user.click(screen.getByRole("button", { name: "Sim, recebi" }));
        expect(onConfirmar).toHaveBeenCalledExactlyOnceWith("2026-12-15");
        expect(onFechar).toHaveBeenCalledOnce();
    });

    it("should close without confirming when the user cancels", async () => {
        const { onConfirmar, onFechar, user } = montar();

        await user.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(onFechar).toHaveBeenCalledOnce();
        expect(onConfirmar).not.toHaveBeenCalled();
    });
});
