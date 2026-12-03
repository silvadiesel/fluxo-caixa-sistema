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
        <FiltersBar busca="" status="todos" categoria="todas" categorias={[{ id: 1, usuarioId: 1, natureza: "receita", nome: "Serviços", ativo: true }]}
            ordem="hoje" pageSize={10} verAtrasadas={false} {...acoes} {...props} />,
    );
    return { user: userEvent.setup(), ...acoes };
}

describe("FiltersBar", () => {
    it("should show the count per status and mark the selected one", async () => {
        const { user, onStatusChange } = montar({ status: "Pendente", contagem: { todos: 12, recebido: 8, pendente: 4 } });

        expect(screen.getByRole("button", { name: "Pendente 4", pressed: true })).toBeVisible();
        expect(screen.getByRole("button", { name: "Todos 12", pressed: false })).toBeVisible();
        await user.click(screen.getByRole("button", { name: "Recebido 8" }));
        expect(onStatusChange).toHaveBeenCalledExactlyOnceWith("Recebido");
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

    it("should let the user remove the overdue filter", async () => {
        const { user, onRemoverAtrasadas } = montar({ verAtrasadas: true });

        await user.click(screen.getByRole("button", { name: "Atrasadas ✕" }));
        expect(onRemoverAtrasadas).toHaveBeenCalledOnce();
    });
});
