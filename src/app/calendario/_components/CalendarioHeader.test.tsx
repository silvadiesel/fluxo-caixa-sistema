import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CalendarioHeader } from "./CalendarioHeader";

vi.mock("@/lib/hooks/useBusca", () => ({ useBusca: () => ({ abrir: vi.fn() }) }));

function renderizar(props: Partial<Parameters<typeof CalendarioHeader>[0]> = {}) {
    const handlers = { onVisao: vi.fn(), onMover: vi.fn(), onHoje: vi.fn() };
    render(<CalendarioHeader textoPeriodo="Dezembro 2026" visao="mes" {...handlers} {...props} />);
    return handlers;
}

describe("CalendarioHeader", () => {
    it("should show the title and the period", () => {
        renderizar();

        expect(screen.getByRole("heading", { name: "Calendário" })).toBeInTheDocument();
        expect(screen.getByText("Dezembro 2026")).toBeInTheDocument();
    });

    it("should move to the previous and next periods and back to today", async () => {
        const { onMover, onHoje } = renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Período anterior" }));
        expect(onMover).toHaveBeenLastCalledWith(-1);
        await userEvent.click(screen.getByRole("button", { name: "Próximo período" }));
        expect(onMover).toHaveBeenLastCalledWith(1);
        await userEvent.click(screen.getByRole("button", { name: "Hoje" }));
        expect(onHoje).toHaveBeenCalledOnce();
    });

    it("should show the three views with the selected one pressed", () => {
        renderizar({ visao: "semana" });

        expect(screen.getByRole("button", { name: "Mês" })).toHaveAttribute("aria-pressed", "false");
        expect(screen.getByRole("button", { name: "Semana" })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("button", { name: "Lista" })).toHaveAttribute("aria-pressed", "false");
    });

    it("should change the view on click", async () => {
        const { onVisao } = renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Lista" }));
        expect(onVisao).toHaveBeenLastCalledWith("lista");
        await userEvent.click(screen.getByRole("button", { name: "Semana" }));
        expect(onVisao).toHaveBeenLastCalledWith("semana");
    });
});
