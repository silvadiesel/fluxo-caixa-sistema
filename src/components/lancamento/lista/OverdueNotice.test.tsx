import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { OverdueNotice } from "./OverdueNotice";

describe("OverdueNotice", () => {
    it("should display the supplied notice and offer the supplied action", async () => {
        const onVer = vi.fn();
        render(
            <OverdueNotice rotulo="Receitas atrasadas" rotuloBotao="Ver atrasadas"
                className="bg-pendente" iconeClassName="text-pendente" onVer={onVer}>
                3 receitas atrasadas · 1 de outubro, 2 de novembro<span> · R$ 4.800,00</span>
            </OverdueNotice>,
        );

        expect(screen.getByRole("complementary", { name: "Receitas atrasadas" }))
            .toHaveTextContent("3 receitas atrasadas · 1 de outubro, 2 de novembro · R$ 4.800,00");
        await userEvent.click(screen.getByRole("button", { name: "Ver atrasadas" }));
        expect(onVer).toHaveBeenCalledOnce();
    });
});
