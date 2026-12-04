import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ExpenseOverdueNotice } from "./ExpenseOverdueNotice";

describe("ExpenseOverdueNotice", () => {
    it("should show how many expenses are overdue by month and their total", async () => {
        const onVerVencidas = vi.fn();
        render(
            <ExpenseOverdueNotice onVerVencidas={onVerVencidas} vencidas={{
                quantidade: 3, valor: 4800, porMes: [{ mes: "2026-10", quantidade: 1 }, { mes: "2026-11", quantidade: 2 }],
            }} />,
        );

        expect(screen.getByRole("complementary", { name: "Despesas vencidas" }))
            .toHaveTextContent("3 despesas vencidas · 1 de outubro, 2 de novembro · R$ 4.800,00");
        await userEvent.click(screen.getByRole("button", { name: "Ver vencidas" }));
        expect(onVerVencidas).toHaveBeenCalledOnce();
    });

    it("should render nothing when there are no overdue expenses", () => {
        render(<ExpenseOverdueNotice onVerVencidas={vi.fn()} vencidas={{ quantidade: 0, valor: 0, porMes: [] }} />);
        expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
    });
});
