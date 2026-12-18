import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { AppToaster } from "@/components/AppToaster";
import { afterEach, expect, it, vi } from "vitest";
import { ConfirmModal } from "./ConfirmModal";

afterEach(() => {
    for (const aviso of toast.getToasts()) toast.dismiss(aviso.id);
});

it("should stay open when the action of a notice is clicked", async () => {
    const onOpenChange = vi.fn();
    const tentarDeNovo = vi.fn();
    render(<>
        <AppToaster />
        <ConfirmModal open onOpenChange={onOpenChange} titulo="Marcar como paga?" subtitulo="Confira a data."
            textoConfirmar="Sim, paguei" onConfirmar={vi.fn()}>conteúdo</ConfirmModal>
    </>);
    toast.error("Não deu para marcar como paga", { action: { label: "Tentar de novo", onClick: tentarDeNovo } });

    await userEvent.click(await screen.findByRole("button", { name: "Tentar de novo" }));

    expect(tentarDeNovo).toHaveBeenCalledOnce();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "Marcar como paga?" })).toBeVisible();
});
