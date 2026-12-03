import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import dayjs from "@/lib/config/dayjs.config";
import type { Lancamento } from "@/lib/types/lancamento.types";
import { DeleteEntryModal } from "./DeleteEntryModal";

const receita: Lancamento = {
    id: 7, tipo: "receita", descricao: "Revisão", categoria: "Serviços", valor: 4800,
    data: dayjs().add(1, "day").format("YYYY-MM-DD"), status: "pendente", observacoes: null,
};

function montar(lancamento = receita, onExcluir = vi.fn<() => Promise<boolean>>().mockResolvedValue(true)) {
    const onOpenChange = vi.fn();
    render(<DeleteEntryModal {...{ lancamento, onExcluir, onOpenChange }} />);
    return { user: userEvent.setup(), onExcluir, onOpenChange };
}

it("should show the receipt and explain that deletion is permanent", () => {
    montar();

    expect(screen.getByRole("dialog", { name: "Excluir receita?" })).toBeVisible();
    expect(screen.getByText("Esta ação é permanente e não pode ser desfeita.")).toBeVisible();
    expect(screen.getByText("Revisão")).toBeVisible();
    expect(screen.getByText(/^\d{1,2} [a-z]{3} · Serviços · Pendente$/)).toBeVisible();
    expect(screen.getByText("+ R$ 4.800,00")).toBeVisible();
});

it("should explain that deleting one installment preserves the others", () => {
    montar({ ...receita, descricao: "Revisão (2/3)" });

    expect(screen.getByText(/Serviços · Pendente · parcela 2\/3$/)).toBeVisible();
    expect(screen.getByText("Só esta parcela é excluída. As outras parcelas continuam.")).toBeVisible();
});

it("should send one deletion on double click, allow retry after failure and close after success", async () => {
    const resultado = Promise.withResolvers<boolean>();
    const excluir = vi.fn<() => Promise<boolean>>().mockReturnValueOnce(resultado.promise).mockResolvedValueOnce(true);
    const { user, onOpenChange } = montar(receita, excluir);
    const confirmar = screen.getByRole("button", { name: "Excluir" });

    await user.dblClick(confirmar);
    expect(excluir).toHaveBeenCalledOnce();
    expect(confirmar).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
    await user.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalled();

    await act(() => resultado.resolve(false));
    expect(confirmar).toBeEnabled();
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.click(confirmar);
    expect(excluir).toHaveBeenCalledTimes(2);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

it("should close without deleting when cancelled", async () => {
    const { user, onExcluir, onOpenChange } = montar();

    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onExcluir).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});
