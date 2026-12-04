import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Periodo } from "@/lib/utils/periodo";
import { MobileHeader } from "./MobileHeader";

function montar(periodo: Periodo, filtrosAtivos = 0) {
    const acoes = { onBuscar: vi.fn(), onAbrirFiltros: vi.fn(), onAbrirPeriodo: vi.fn() };
    render(<MobileHeader ativo="receita" hrefs={{ despesa: "/despesa", receita: "/receita" }}
        periodo={periodo} filtrosAtivos={filtrosAtivos} {...acoes} />);
    return { ...acoes, user: userEvent.setup() };
}

describe("MobileHeader", () => {
    it("should mark Expenses as current and keep the period in the Income link", () => {
        render(<MobileHeader
            ativo="despesa"
            hrefs={{ despesa: "/despesa?mes=3&ano=2026&ate=2026-05", receita: "/receita?mes=3&ano=2026&ate=2026-05" }}
            periodo={{ de: "2026-03", ate: "2026-05" }}
            filtrosAtivos={0} onBuscar={vi.fn()} onAbrirFiltros={vi.fn()} onAbrirPeriodo={vi.fn()}
        />);

        expect(screen.getByRole("link", { name: "Despesas", current: "page" })).toBeVisible();
        const receitas = screen.getByRole("link", { name: "Receitas", current: false });
        expect(receitas).toHaveAttribute("href", "/receita?mes=3&ano=2026&ate=2026-05");
    });

    it("should tell how many filters are in use and open the filters", async () => {
        const { onAbrirFiltros, user } = montar({ de: "2026-12", ate: "2026-12" }, 2);

        await user.click(screen.getByRole("button", { name: "Filtrar e ordenar, 2 em uso" }));
        expect(onAbrirFiltros).toHaveBeenCalledOnce();
    });

    it("should show the whole year as the period and open the period picker", async () => {
        const { onAbrirPeriodo, user } = montar({ de: "2026-01", ate: "2026-12" });

        expect(screen.getByRole("button", { name: "Filtrar e ordenar" })).toBeVisible();
        await user.click(screen.getByRole("button", { name: "2026 inteiro" }));
        expect(onAbrirPeriodo).toHaveBeenCalledOnce();
    });
});
