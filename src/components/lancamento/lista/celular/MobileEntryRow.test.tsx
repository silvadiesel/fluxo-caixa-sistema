import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { MobileEntryRow } from "./MobileEntryRow";

it("should show the overdue detail and settle the entry when tapping the circle", async () => {
    const user = userEvent.setup();
    const onBaixar = vi.fn();

    render(
        <ul>
            <MobileEntryRow
                circulo={{ estado: "atrasada", classeAtrasada: "bg-vencida", rotulo: "Pagar Aluguel", onBaixar }}
                titulo="Aluguel" detalhe="Imóvel · vencida" classeDetalhe="text-destructive"
                valor="− R$ 900,00" onAbrir={vi.fn()}
            />
        </ul>
    );

    expect(screen.getByText("Imóvel · vencida")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Pagar Aluguel" }));
    expect(onBaixar).toHaveBeenCalledOnce();
});
