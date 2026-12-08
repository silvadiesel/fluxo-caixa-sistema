import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { FormNovaCategoria } from "../useTelaConfiguracao";
import { NovaCategoriaModal } from "./NovaCategoriaModal";

const formBase: FormNovaCategoria = { natureza: "despesa", nome: "", parte: "DESPESA_OPERACIONAL", enviando: false };

function renderizar(form: Partial<FormNovaCategoria> = {}) {
    const handlers = { onMudar: vi.fn(), onFechar: vi.fn(), onAdicionar: vi.fn() };
    render(<NovaCategoriaModal form={{ ...formBase, ...form }} {...handlers} />);
    return handlers;
}

describe("NovaCategoriaModal", () => {
    it("should render nothing without a form", () => {
        render(<NovaCategoriaModal form={null} onMudar={vi.fn()} onFechar={vi.fn()} onAdicionar={vi.fn()} />);

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should show type, name and the DRE parts for a despesa", () => {
        renderizar({ nome: "Pix", parte: "CUSTO_PRODUTO_SERVICO" });

        expect(screen.getByRole("dialog", { name: "Nova categoria" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Despesa" })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("button", { name: "Receita" })).toHaveAttribute("aria-pressed", "false");
        expect(screen.getByRole("textbox", { name: "Nome *" })).toHaveValue("Pix");
        expect(screen.getAllByRole("radio")).toHaveLength(4);
        expect(screen.getByRole("radio", { name: /Antes do Lucro Bruto/ })).toBeChecked();
    });

    it("should show the Receita bruta note instead of the parts for a receita", () => {
        renderizar({ natureza: "receita" });

        expect(screen.getByText("Categorias de receita entram sempre em Receita bruta.")).toBeInTheDocument();
        expect(screen.queryByRole("radio")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Receita" })).toHaveAttribute("aria-pressed", "true");
    });

    it("should report type, name and part changes", async () => {
        const { onMudar } = renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Receita" }));
        expect(onMudar).toHaveBeenLastCalledWith({ natureza: "receita" });

        await userEvent.type(screen.getByRole("textbox", { name: "Nome *" }), "P");
        expect(onMudar).toHaveBeenLastCalledWith({ nome: "P" });

        await userEvent.click(screen.getByRole("radio", { name: /junto com as despesas financeiras/ }));
        expect(onMudar).toHaveBeenLastCalledWith({ parte: "DESPESA_FINANCEIRA" });
    });

    it("should expose the name error as the field description", () => {
        renderizar({ erroNome: "Já existe uma categoria com esse nome" });

        const campo = screen.getByRole("textbox", { name: "Nome *" });
        expect(campo).toBeInvalid();
        expect(campo).toHaveAccessibleDescription("Já existe uma categoria com esse nome");
    });

    it("should call onAdicionar and onFechar from the actions", async () => {
        const { onAdicionar, onFechar } = renderizar({ nome: "Pix" });

        await userEvent.click(screen.getByRole("button", { name: "Adicionar categoria" }));
        expect(onAdicionar).toHaveBeenCalledTimes(1);

        await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(onFechar).toHaveBeenCalledTimes(1);
    });

    it("should lock the fields and actions while the request is pending", () => {
        renderizar({ enviando: true, nome: "Pix" });

        expect(screen.getByRole("textbox", { name: "Nome *" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Despesa" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Receita" })).toBeDisabled();
        for (const radio of screen.getAllByRole("radio")) expect(radio).toBeDisabled();
        expect(screen.getByRole("button", { name: "Adicionar categoria" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
    });

    it("should focus the name again when the request ends with the modal still open", () => {
        const props = { onMudar: vi.fn(), onFechar: vi.fn(), onAdicionar: vi.fn() };
        const { rerender } = render(<NovaCategoriaModal form={{ ...formBase, nome: "Pix", enviando: true }} {...props} />);
        expect(screen.getByRole("textbox", { name: "Nome *" })).not.toHaveFocus();

        rerender(<NovaCategoriaModal form={{ ...formBase, nome: "Pix", erroNome: "Já existe uma categoria com esse nome" }} {...props} />);
        expect(screen.getByRole("textbox", { name: "Nome *" })).toHaveFocus();
    });
});
