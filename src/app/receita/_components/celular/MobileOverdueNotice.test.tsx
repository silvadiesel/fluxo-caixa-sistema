import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MobileOverdueNotice } from "./MobileOverdueNotice";

describe("MobileOverdueNotice", () => {
    it("should show how many receipts are overdue and offer to see them", async () => {
        const onVer = vi.fn();
        render(<MobileOverdueNotice atrasadas={{ quantidade: 3, valor: 5600, porMes: [] }} onVer={onVer} />);

        expect(screen.getByText("3 receitas atrasadas")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Ver" }));
        expect(onVer).toHaveBeenCalledOnce();
    });

    it("should show nothing when no receipt is overdue", () => {
        render(<MobileOverdueNotice atrasadas={{ quantidade: 0, valor: 0, porMes: [] }} onVer={vi.fn()} />);

        expect(screen.queryByRole("complementary", { name: "Receitas atrasadas" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Ver" })).not.toBeInTheDocument();
    });
});
