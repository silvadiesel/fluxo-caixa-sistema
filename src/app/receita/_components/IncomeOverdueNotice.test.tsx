import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { IncomeOverdueNotice } from "./IncomeOverdueNotice";

describe("IncomeOverdueNotice", () => {
    it("should show how many receipts are overdue by month and their total", async () => {
        const onVerAtrasadas = vi.fn();
        render(
            <IncomeOverdueNotice onVerAtrasadas={onVerAtrasadas} atrasadas={{
                quantidade: 3, valor: 4800, porMes: [{ mes: "2026-10", quantidade: 1 }, { mes: "2026-11", quantidade: 2 }],
            }} />,
        );

        expect(screen.getByRole("complementary", { name: "Receitas atrasadas" }))
            .toHaveTextContent("3 receitas atrasadas · 1 de outubro, 2 de novembro · R$ 4.800,00");
        await userEvent.click(screen.getByRole("button", { name: "Ver atrasadas" }));
        expect(onVerAtrasadas).toHaveBeenCalledOnce();
    });

    it("should render nothing when there are no overdue receipts", () => {
        render(<IncomeOverdueNotice onVerAtrasadas={vi.fn()} atrasadas={{ quantidade: 0, valor: 0, porMes: [] }} />);
        expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
    });
});
