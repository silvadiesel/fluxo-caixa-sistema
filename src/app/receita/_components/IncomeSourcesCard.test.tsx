import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { IncomeSourcesCard } from "./IncomeSourcesCard";

function montar(props: Partial<ComponentProps<typeof IncomeSourcesCard>> = {}) {
    const onSelecionar = vi.fn();
    render(<IncomeSourcesCard selecionada="todas" erro={false} onSelecionar={onSelecionar} {...props} />);
    return onSelecionar;
}

describe("IncomeSourcesCard", () => {
    it("should list the categories with their totals and filter by the clicked one", async () => {
        const onSelecionar = montar({
            selecionada: "Peças",
            categorias: [{ categoria: "Serviços", valor: 4800, valorAnterior: 0 }, { categoria: "Peças", valor: 1200, valorAnterior: 0 }],
        });

        expect(screen.getByRole("button", { name: /^Serviços R\$\s4\.800,00$/, pressed: false })).toBeVisible();
        expect(screen.getByRole("button", { name: /^Peças R\$\s1\.200,00$/, pressed: true })).toBeVisible();
        expect(screen.getByText(/Categoria com maior receita:/)).toHaveTextContent("Categoria com maior receita: Serviços.");
        await userEvent.click(screen.getByRole("button", { name: /^Serviços R\$\s4\.800,00$/ }));
        expect(onSelecionar).toHaveBeenCalledExactlyOnceWith("Serviços");
    });

    it("should show loading dots while the categories are undefined", () => {
        montar();
        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
    });

    it("should show a dash when no category has income", () => {
        montar({ categorias: [] });
        expect(screen.getByText("—")).toBeVisible();
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("should tell when the categories could not be loaded", () => {
        montar({ erro: true });
        expect(screen.getByText("Não foi possível carregar")).toBeVisible();
    });
});
