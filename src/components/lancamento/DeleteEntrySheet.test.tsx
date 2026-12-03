import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import dayjs from "@/lib/config/dayjs.config";
import type { Lancamento } from "@/lib/types/lancamento.types";
import { DeleteEntrySheet } from "./DeleteEntrySheet";

const receita: Lancamento = {
    id: 7, tipo: "receita", descricao: "Revisão", categoria: "Serviços", valor: 4800,
    data: dayjs().add(1, "day").format("YYYY-MM-DD"), status: "pendente", observacoes: null,
};

function montar(onExcluir = vi.fn<() => Promise<boolean>>().mockResolvedValue(true)) {
    const onOpenChange = vi.fn();
    render(<DeleteEntrySheet lancamento={receita} {...{ onExcluir, onOpenChange }} />);
    return { user: userEvent.setup(), onExcluir, onOpenChange };
}

it("should show the receipt and explain that deletion is permanent", () => {
    montar();

    expect(screen.getByRole("dialog", { name: "Excluir receita?" })).toBeVisible();
    expect(screen.getByText("Esta ação é permanente e não pode ser desfeita.")).toBeVisible();
    expect(screen.getByText("Revisão")).toBeVisible();
    expect(screen.getByText("+ R$ 4.800,00")).toBeVisible();
});

it("should close without deleting when cancelled", async () => {
    const { user, onExcluir, onOpenChange } = montar();

    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onExcluir).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

it("should disable both buttons while deleting and enable them again after a failure", async () => {
    const resultado = Promise.withResolvers<boolean>();
    const excluir = vi.fn<() => Promise<boolean>>().mockReturnValueOnce(resultado.promise).mockResolvedValueOnce(true);
    const { user, onOpenChange } = montar(excluir);
    const confirmar = screen.getByRole("button", { name: "Excluir" });
    const cancelar = screen.getByRole("button", { name: "Cancelar" });

    await user.click(confirmar);
    expect(excluir).toHaveBeenCalledOnce();
    expect(confirmar).toBeDisabled();
    expect(cancelar).toBeDisabled();

    await act(() => resultado.resolve(false));
    expect(confirmar).toBeEnabled();
    expect(cancelar).toBeEnabled();
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.click(confirmar);
    expect(excluir).toHaveBeenCalledTimes(2);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});
