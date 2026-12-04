import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import { ListHeader } from "./ListHeader";

describe("ListHeader", () => {
    it("should show the title and period and open a new receipt", async () => {
        const onNova = vi.fn();
        render(
            <ContextoBusca.Provider value={{ abrir: vi.fn() }}>
                <ListHeader titulo="Receitas" rotuloNovo="+ Nova receita" classeDicas="bg-pendente text-primary hover:bg-pendente"
                    periodo={{ de: "2026-12", ate: "2026-12" }} onPeriodoChange={vi.fn()} onNova={onNova} />
            </ContextoBusca.Provider>,
        );

        expect(screen.getByRole("heading", { level: 1, name: "Receitas" })).toBeVisible();
        expect(screen.getByRole("button", { name: "Dezembro 2026" })).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "+ Nova receita" }));
        expect(onNova).toHaveBeenCalledOnce();
    });
});
