import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PeriodPicker } from "./PeriodPicker";

const dezembro = { de: "2026-12", ate: "2026-12" };

describe("PeriodPicker", () => {
    it("should show December 2026 and let the user go to the previous month", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(<PeriodPicker periodo={dezembro} onChange={onChange} />);

        expect(screen.getByRole("button", { name: "Dezembro 2026" })).toBeVisible();
        await user.click(screen.getByRole("button", { name: "Mês anterior" }));
        expect(onChange).toHaveBeenCalledWith({ de: "2026-11", ate: "2026-11" });
    });

    it("should select March and close the popover", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(<PeriodPicker periodo={dezembro} onChange={onChange} />);

        await user.click(screen.getByRole("button", { name: "Dezembro 2026" }));
        const popover = screen.getByRole("dialog", { name: "Período" });
        expect(within(popover).getByRole("button", { name: "Dez", pressed: true })).toBeVisible();
        await user.click(within(popover).getByRole("button", { name: "Mar" }));

        expect(onChange).toHaveBeenCalledWith({ de: "2026-03", ate: "2026-03" });
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("should select January through December for the displayed year", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(<PeriodPicker periodo={dezembro} onChange={onChange} />);

        await user.click(screen.getByRole("button", { name: "Dezembro 2026" }));
        await user.click(screen.getByRole("button", { name: "Ano anterior" }));
        await user.click(screen.getByRole("button", { name: "Ano inteiro" }));

        expect(onChange).toHaveBeenCalledWith({ de: "2025-01", ate: "2025-12" });
    });

    it("should guide the user through selecting a range across years", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(<PeriodPicker periodo={{ de: "2025-12", ate: "2025-12" }} onChange={onChange} />);

        await user.click(screen.getByRole("button", { name: "Dezembro 2025" }));
        await user.click(screen.getByRole("button", { name: "Selecionar período" }));
        expect(screen.getByText("Clique no mês inicial e depois no final")).toBeVisible();
        await user.click(screen.getByRole("button", { name: "Nov" }));
        expect(screen.getByText("Agora clique no mês final, até 5 anos")).toBeVisible();
        expect(onChange).not.toHaveBeenCalled();
        await user.click(screen.getByRole("button", { name: "Próximo ano" }));
        await user.click(screen.getByRole("button", { name: "Fev" }));

        expect(onChange).toHaveBeenCalledWith({ de: "2025-11", ate: "2026-02" });
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("should disable the months more than five years after the first one", async () => {
        const user = userEvent.setup();
        render(<PeriodPicker periodo={{ de: "2025-12", ate: "2025-12" }} onChange={vi.fn()} />);

        await user.click(screen.getByRole("button", { name: "Dezembro 2025" }));
        await user.click(screen.getByRole("button", { name: "Selecionar período" }));
        await user.click(screen.getByRole("button", { name: "Jan" }));
        for (let i = 0; i < 4; i++) await user.click(screen.getByRole("button", { name: "Próximo ano" }));
        expect(screen.getByRole("button", { name: "Dez" })).toBeEnabled();

        await user.click(screen.getByRole("button", { name: "Próximo ano" }));
        expect(screen.getByRole("button", { name: "Jan" })).toBeDisabled();
    });
});
