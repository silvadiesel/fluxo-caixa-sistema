import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Periodo } from "@/lib/utils/periodo";
import { PeriodSheet } from "./PeriodSheet";

function TestScreen({ onAplicar }: { onAplicar(p: Periodo): void }) {
    const [open, setOpen] = useState(true);
    return (
        <>
            <button onClick={() => setOpen(true)}>Abrir período</button>
            <PeriodSheet
                open={open}
                onOpenChange={setOpen}
                periodo={{ de: "2026-12", ate: "2026-12" }}
                onAplicar={onAplicar}
            />
        </>
    );
}

describe("PeriodSheet", () => {
    it("should apply a range of months only after confirmation", async () => {
        const user = userEvent.setup();
        const onAplicar = vi.fn();
        render(<TestScreen onAplicar={onAplicar} />);

        await user.click(screen.getByRole("button", { name: "Vários meses" }));
        await user.click(screen.getByRole("button", { name: "Jan" }));
        expect(screen.getByText("Agora toque no último mês")).toBeVisible();
        await user.click(screen.getByRole("button", { name: "Mar" }));
        expect(screen.getByRole("button", { name: "Fev", pressed: true })).toBeVisible();
        expect(onAplicar).not.toHaveBeenCalled();
        await user.click(screen.getByRole("button", { name: "Aplicar" }));

        expect(onAplicar).toHaveBeenCalledWith({ de: "2026-01", ate: "2026-03" });
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("should discard a draft when the user cancels", async () => {
        const user = userEvent.setup();
        const onAplicar = vi.fn();
        render(<TestScreen onAplicar={onAplicar} />);

        await user.click(screen.getByRole("button", { name: "Jan" }));
        await user.click(screen.getByRole("button", { name: "Cancelar" }));

        expect(onAplicar).not.toHaveBeenCalled();
        expect(screen.queryByRole("dialog")).toBeNull();

        await user.click(screen.getByRole("button", { name: "Abrir período" }));
        expect(screen.getByRole("button", { name: "Dez", pressed: true })).toBeVisible();
    });

    it("should apply the whole year shown in the sheet", async () => {
        const user = userEvent.setup();
        const onAplicar = vi.fn();
        render(<TestScreen onAplicar={onAplicar} />);

        await user.click(screen.getByRole("button", { name: "Próximo ano" }));
        await user.click(screen.getByRole("button", { name: "Ano inteiro" }));
        await user.click(screen.getByRole("button", { name: "Aplicar" }));

        expect(onAplicar).toHaveBeenCalledWith({ de: "2027-01", ate: "2027-12" });
    });
});
