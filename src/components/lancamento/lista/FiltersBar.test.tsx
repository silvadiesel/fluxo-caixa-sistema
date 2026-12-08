import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { FiltersBar } from "./FiltersBar";

function montar(props: Partial<ComponentProps<typeof FiltersBar>> = {}) {
    const acoes = {
        onBuscaChange: vi.fn(), onStatusChange: vi.fn(), onCategoriaChange: vi.fn(),
        onOrdemChange: vi.fn(), onPageSizeChange: vi.fn(), onRemoverAtrasadas: vi.fn(),
    };
    render(
        <FiltersBar busca="" status="todos" categoria="todas" categorias={[{ id: 1, usuarioId: 1, natureza: "receita", nome: "Serviços", ativo: true, dreGrupo: "RECEITA_BRUTA" }]}
            ordem="hoje" pageSize={10} verAtrasadas={false} rotulo="Filtros de receitas"
            rotuloFiltroAtraso="Atrasadas ✕" classeFiltroAtraso="bg-pendente text-primary hover:bg-atrasada"
            statusOpcoes={[
                { valor: "todos", rotulo: "Todos" },
                { valor: "pago", rotulo: "Recebido" },
                { valor: "pendente", rotulo: "Pendente" },
                { valor: "cancelado", rotulo: "Cancelado" },
            ]} {...acoes} {...props} />,
    );
    return { user: userEvent.setup(), ...acoes };
}

describe("FiltersBar", () => {
    it("should show the count per status and mark the selected one", async () => {
        const { user, onStatusChange } = montar({ status: "pendente", statusOpcoes: [
            { valor: "todos", rotulo: "Todos", quantidade: 12 },
            { valor: "pago", rotulo: "Recebido", quantidade: 8 },
            { valor: "pendente", rotulo: "Pendente", quantidade: 4 },
            { valor: "cancelado", rotulo: "Cancelado" },
        ] });

        expect(screen.getByRole("button", { name: "Pendente 4", pressed: true })).toBeVisible();
        expect(screen.getByRole("button", { name: "Todos 12", pressed: false })).toBeVisible();
        await user.click(screen.getByRole("button", { name: "Recebido 8" }));
        expect(onStatusChange).toHaveBeenCalledExactlyOnceWith("pago");
    });

    it("should show Pago 3 when supplied as a status option", () => {
        montar({ statusOpcoes: [{ valor: "pago", rotulo: "Pago", quantidade: 3 }] });
        expect(screen.getByRole("button", { name: "Pago 3" })).toBeVisible();
    });

    it("should send each typed character of the search", async () => {
        const { user, onBuscaChange } = montar();

        await user.type(screen.getByRole("searchbox", { name: "Buscar por descrição ou observação" }), "R");
        expect(onBuscaChange).toHaveBeenCalledExactlyOnceWith("R");
    });

    it("should filter by the chosen category", async () => {
        const { user, onCategoriaChange } = montar();

        expect(screen.getByRole("combobox", { name: "Categoria" })).toHaveTextContent("Todas as categorias");
        await user.click(screen.getByRole("combobox", { name: "Categoria" }));
        await user.click(screen.getByRole("option", { name: "Serviços" }));
        expect(onCategoriaChange).toHaveBeenCalledExactlyOnceWith("Serviços");
    });

    it("should show the selected category as a removable chip", async () => {
        const { user, onCategoriaChange } = montar({ categoria: "Serviços" });

        await user.click(screen.getByRole("button", { name: "Serviços ✕" }));
        expect(onCategoriaChange).toHaveBeenCalledExactlyOnceWith("todas");
    });

    it("should not show a category chip when all categories are shown", () => {
        montar();
        expect(screen.queryByRole("button", { name: /✕/ })).not.toBeInTheDocument();
    });

    it("should let the user remove the overdue filter", async () => {
        const { user, onRemoverAtrasadas } = montar({ verAtrasadas: true });

        await user.click(screen.getByRole("button", { name: "Atrasadas ✕" }));
        expect(onRemoverAtrasadas).toHaveBeenCalledOnce();
    });
});
