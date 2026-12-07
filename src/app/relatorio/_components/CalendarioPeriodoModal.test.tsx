import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { CalendarioPeriodoModal } from "./CalendarioPeriodoModal";

function montar() {
    const onGerar = vi.fn();
    const onOpenChange = vi.fn();
    render(<CalendarioPeriodoModal aberto hoje="2026-12-15" onOpenChange={onOpenChange} onGerar={onGerar} />);
    return { onGerar, onOpenChange };
}

describe("CalendarioPeriodoModal", () => {
    it("should show the previous and current months", () => {
        montar();
        expect(screen.getByText("novembro 2026")).toBeVisible();
        expect(screen.getByText("dezembro 2026")).toBeVisible();
    });

    it("should pick the start and end dates and generate the report", async () => {
        const { onGerar } = montar();
        const gerar = screen.getByRole("button", { name: "Gerar relatório" });

        expect(screen.getByText("Clique na data inicial")).toBeVisible();
        expect(gerar).toBeDisabled();

        await userEvent.click(screen.getByRole("button", { name: /\b5 de dezembro de 2026/ }));
        expect(screen.getByText("Agora clique na data final")).toBeVisible();
        expect(screen.getByText("05/12/2026")).toBeVisible();
        expect(gerar).toBeDisabled();

        await userEvent.click(screen.getByRole("button", { name: /\b12 de dezembro de 2026/ }));
        expect(screen.getByText("8 dias selecionados")).toBeVisible();
        expect(gerar).toBeEnabled();

        await userEvent.click(gerar);
        expect(onGerar).toHaveBeenCalledWith("2026-12-05", "2026-12-12");
    });

    it("should count a single-day range", async () => {
        montar();
        await userEvent.click(screen.getByRole("button", { name: /\b7 de dezembro de 2026/ }));
        await userEvent.click(screen.getByRole("button", { name: /\b7 de dezembro de 2026/ }));
        expect(screen.getByText("1 dia selecionado")).toBeVisible();
    });

    it("should close on cancel", async () => {
        const { onOpenChange } = montar();
        await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("should show the month a year ahead after the keyboard year jump", async () => {
        montar();
        await userEvent.click(screen.getByRole("button", { name: /\b15 de dezembro de 2026/ }));
        await userEvent.keyboard("{Shift>}{PageDown}{/Shift}");
        expect(await screen.findByText("dezembro 2027")).toBeVisible();
        expect(screen.getByRole("button", { name: /\b15 de dezembro de 2027/ })).toHaveFocus();
    });

    it("should give the focus back to the button that opened it", async () => {
        function ComBotao() {
            const [aberto, setAberto] = useState(false);
            return (
                <>
                    <button type="button" onClick={() => setAberto(true)}>Personalizado</button>
                    <CalendarioPeriodoModal aberto={aberto} hoje="2026-12-15" onOpenChange={setAberto} onGerar={vi.fn()} />
                </>
            );
        }
        render(<ComBotao />);
        const personalizado = screen.getByRole("button", { name: "Personalizado" });

        await userEvent.click(personalizado);
        await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
        await waitFor(() => expect(personalizado).toHaveFocus());

        await userEvent.click(personalizado);
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(personalizado).toHaveFocus());
    });
});
