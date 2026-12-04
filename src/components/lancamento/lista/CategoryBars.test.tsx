import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { CategoryBars } from "./CategoryBars";

function montar(props: Partial<ComponentProps<typeof CategoryBars>> = {}) {
    const onSelecionar = vi.fn();
    render(<CategoryBars titulo="Receitas por categoria" classeBarra="bg-lima-forte" selecionada="todas"
        erro={false} onSelecionar={onSelecionar} {...props} />);
    return onSelecionar;
}

describe("CategoryBars", () => {
    it("should list the categories with their totals and filter by the clicked one", async () => {
        const onSelecionar = montar({
            selecionada: "Peças",
            itens: [{ categoria: "Serviços", valor: 4800 }, { categoria: "Peças", valor: 1200 }],
        });

        expect(screen.getByRole("button", { name: /^Serviços R\$\s4\.800,00$/, pressed: false })).toBeVisible();
        expect(screen.getByRole("button", { name: /^Peças R\$\s1\.200,00$/, pressed: true })).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: /^Serviços R\$\s4\.800,00$/ }));
        expect(onSelecionar).toHaveBeenCalledExactlyOnceWith("Serviços");
    });

    it("should show only the five largest categories, without a note below", () => {
        montar({
            itens: ["Serviços", "Peças", "Óleo", "Filtros", "Pneus", "Fretes", "Outros"]
                .map((categoria, i) => ({ categoria, valor: 7000 - i * 1000 })),
        });

        expect(screen.getAllByRole("button").map((botao) => botao.title))
            .toEqual(["Serviços", "Peças", "Óleo", "Filtros", "Pneus"]);
        expect(screen.queryByText(/Clicar numa categoria/)).not.toBeInTheDocument();
    });

    it("should render the content supplied for each category after its bar", () => {
        montar({
            itens: [{ categoria: "Serviços", valor: 4800 }, { categoria: "Peças", valor: 1200 }],
            depoisDaBarra: (categoria) => categoria === "Serviços" ? "▲ 20%" : "▼ 10%",
        });

        expect(screen.getByRole("button", { name: /Serviços/ })).toHaveTextContent("▲ 20%");
        expect(screen.getByRole("button", { name: /Peças/ })).toHaveTextContent("▼ 10%");
    });

    it("should show loading dots while the categories are undefined", () => {
        montar();
        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
    });

    it("should show a dash when no category has income", () => {
        montar({ itens: [] });
        expect(screen.getByText("—")).toBeVisible();
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("should tell when the categories could not be loaded", () => {
        montar({ erro: true });
        expect(screen.getByText("Não foi possível carregar")).toBeVisible();
    });
});
