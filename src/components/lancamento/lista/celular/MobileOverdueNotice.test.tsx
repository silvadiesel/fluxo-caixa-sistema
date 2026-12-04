import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MobileOverdueNotice } from "./MobileOverdueNotice";

describe("MobileOverdueNotice", () => {
    it("should show how many receipts are overdue and offer to see them", async () => {
        const onVer = vi.fn();
        render(<MobileOverdueNotice rotulo="Receitas atrasadas" onVer={onVer}>3 receitas atrasadas</MobileOverdueNotice>);

        expect(screen.getByText("3 receitas atrasadas")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Ver" }));
        expect(onVer).toHaveBeenCalledOnce();
    });

});
