import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { ConfirmarRecebimento } from "./ConfirmarRecebimento";

const receita: ReceitaDadosUI = {
    id: 1, usuarioId: 1, descricao: "Serviço Transportes Silva", categoria: "Serviços",
    valor: 4800, status: "Pendente", data: "2026-12-14",
};

function montar(onConfirmar = vi.fn<(data: string) => Promise<boolean>>().mockResolvedValue(true)) {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(<ConfirmarRecebimento receita={receita} hoje="2026-12-15" {...{ onConfirmar, onOpenChange }} />);
    return { user, onConfirmar, onOpenChange };
}

describe("ConfirmarRecebimento", () => {
    it("should show the receipt details and use today as the default receipt date", async () => {
        const { user, onConfirmar, onOpenChange } = montar();

        expect(screen.getByRole("dialog", { name: "Marcar como recebida?" })).toBeVisible();
        expect(screen.getByText("Serviço Transportes Silva")).toBeVisible();
        expect(screen.getByText("Serviços · Ontem")).toBeVisible();
        expect(screen.getByText("+ R$ 4.800,00")).toBeVisible();
        expect(screen.getByText("Recebida em")).toBeVisible();
        expect(screen.getByRole("button", { name: "Recebida em" })).toHaveTextContent("15/12/2026");

        await user.click(screen.getByRole("button", { name: "Sim, recebi" }));
        expect(onConfirmar).toHaveBeenCalledWith("2026-12-15");
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("should submit the date selected in the calendar", async () => {
        const { user, onConfirmar } = montar();

        await user.click(screen.getByRole("button", { name: "Recebida em" }));
        await user.click(screen.getByRole("button", { name: /12 de dezembro de 2026/i }));
        expect(screen.getByRole("button", { name: "Recebida em" })).toHaveTextContent("12/12/2026");

        await user.click(screen.getByRole("button", { name: "Sim, recebi" }));
        expect(onConfirmar).toHaveBeenCalledWith("2026-12-12");
    });

    it("should send a single confirmation on a double click and enable retry if it fails", async () => {
        const resultado = Promise.withResolvers<boolean>();
        const { user, onConfirmar, onOpenChange } = montar(vi.fn().mockReturnValue(resultado.promise));
        const confirmar = screen.getByRole("button", { name: "Sim, recebi" });

        await user.dblClick(confirmar);
        expect(onConfirmar).toHaveBeenCalledOnce();
        expect(confirmar).toBeDisabled();
        expect(onOpenChange).not.toHaveBeenCalled();

        await act(() => resultado.resolve(false));
        expect(confirmar).toBeEnabled();
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("should cancel without confirming the receipt", async () => {
        const { user, onConfirmar, onOpenChange } = montar();

        await user.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(onOpenChange).toHaveBeenCalledWith(false);
        expect(onConfirmar).not.toHaveBeenCalled();
    });
});
