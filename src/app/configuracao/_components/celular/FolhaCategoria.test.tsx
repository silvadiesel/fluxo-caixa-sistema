import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Categoria } from "@/lib/hooks/useCategorias";
import type { FormEdicaoCategoria, FormNovaCategoria } from "../../useTelaConfiguracao";
import { FolhaEditarCategoria, FolhaNovaCategoria } from "./FolhaCategoria";

const fornecedores: Categoria = {
    id: 1, usuarioId: 1, natureza: "despesa", nome: "Fornecedores", ativo: true,
    dreGrupo: "CUSTO_PRODUTO_SERVICO", emUso: 86,
};

const novaBase: FormNovaCategoria = { natureza: "despesa", nome: "", parte: "DESPESA_OPERACIONAL", enviando: false };
const edicaoBase: FormEdicaoCategoria = {
    natureza: "despesa", categoria: fornecedores, nome: "Fornecedores", parte: "CUSTO_PRODUTO_SERVICO", ativo: true, enviando: false,
};

describe("FolhaNovaCategoria", () => {
    function renderizar(form: Partial<FormNovaCategoria> = {}) {
        const handlers = { onMudar: vi.fn(), onFechar: vi.fn(), onAdicionar: vi.fn() };
        render(<FolhaNovaCategoria form={{ ...novaBase, ...form }} {...handlers} />);
        return handlers;
    }

    it("should render nothing without a form", () => {
        render(<FolhaNovaCategoria form={null} onMudar={vi.fn()} onFechar={vi.fn()} onAdicionar={vi.fn()} />);

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should show type, name and parts for a despesa", () => {
        renderizar({ parte: "DESPESA_FINANCEIRA" });

        expect(screen.getByRole("dialog", { name: "Nova categoria" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Despesa" })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("textbox", { name: "Nome *" })).toBeInTheDocument();
        expect(screen.getAllByRole("radio")).toHaveLength(4);
        expect(screen.getByRole("radio", { name: "Antes do Lucro" })).toBeChecked();
    });

    it("should show the Receita bruta note for a receita", () => {
        renderizar({ natureza: "receita" });

        expect(screen.getByText("Categorias de receita entram sempre em Receita bruta.")).toBeInTheDocument();
        expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    });

    it("should report changes and call the actions", async () => {
        const { onMudar, onAdicionar, onFechar } = renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Receita" }));
        expect(onMudar).toHaveBeenLastCalledWith({ natureza: "receita" });
        await userEvent.type(screen.getByRole("textbox", { name: "Nome *" }), "P");
        expect(onMudar).toHaveBeenLastCalledWith({ nome: "P" });
        await userEvent.click(screen.getByRole("radio", { name: "Antes da Receita Líquida" }));
        expect(onMudar).toHaveBeenLastCalledWith({ parte: "IMPOSTO_SOBRE_RECEITA" });

        await userEvent.click(screen.getByRole("button", { name: "Adicionar categoria" }));
        expect(onAdicionar).toHaveBeenCalledTimes(1);
        await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(onFechar).toHaveBeenCalledTimes(1);
    });

    it("should expose the name error as the field description", () => {
        renderizar({ erroNome: "Informe o nome" });

        expect(screen.getByRole("textbox", { name: "Nome *" })).toHaveAccessibleDescription("Informe o nome");
    });

    it("should lock the fields and actions while the request is pending", () => {
        renderizar({ enviando: true });

        expect(screen.getByRole("textbox", { name: "Nome *" })).toBeDisabled();
        for (const radio of screen.getAllByRole("radio")) expect(radio).toBeDisabled();
        expect(screen.getByRole("button", { name: "Adicionar categoria" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
    });
});

describe("FolhaEditarCategoria", () => {
    function renderizar(form: Partial<FormEdicaoCategoria> = {}) {
        const handlers = { onMudar: vi.fn(), onFechar: vi.fn(), onSalvar: vi.fn(), onExcluir: vi.fn() };
        render(<FolhaEditarCategoria form={{ ...edicaoBase, ...form }} {...handlers} />);
        return handlers;
    }

    it("should render nothing without a form", () => {
        render(<FolhaEditarCategoria form={null} onMudar={vi.fn()} onFechar={vi.fn()} onSalvar={vi.fn()} onExcluir={vi.fn()} />);

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should show name, part, active switch and usage", () => {
        renderizar();

        expect(screen.getByRole("dialog", { name: "Editar categoria" })).toBeInTheDocument();
        expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Fornecedores");
        expect(screen.getByRole("radio", { name: "Antes do Lucro Bruto" })).toBeChecked();
        expect(screen.getByRole("switch", { name: "Ativa" })).toBeChecked();
        expect(screen.getByText("86 lançamentos")).toBeInTheDocument();
    });

    it("should show the Receita bruta note for a receita", () => {
        renderizar({ natureza: "receita" });

        expect(screen.getByText("Categorias de receita entram sempre em Receita bruta.")).toBeInTheDocument();
        expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    });

    it("should report name, part and active changes", async () => {
        const { onMudar } = renderizar();

        await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "s");
        expect(onMudar).toHaveBeenLastCalledWith({ nome: "Fornecedoress" });
        await userEvent.click(screen.getByRole("radio", { name: "Antes do Lucro" }));
        expect(onMudar).toHaveBeenLastCalledWith({ parte: "DESPESA_FINANCEIRA" });
        await userEvent.click(screen.getByRole("switch", { name: "Ativa" }));
        expect(onMudar).toHaveBeenLastCalledWith({ ativo: false });
    });

    it("should call save, cancel and delete", async () => {
        const { onSalvar, onFechar, onExcluir } = renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
        expect(onSalvar).toHaveBeenCalledTimes(1);
        await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(onFechar).toHaveBeenCalledTimes(1);
        await userEvent.click(screen.getByRole("button", { name: "Excluir categoria" }));
        expect(onExcluir).toHaveBeenCalledTimes(1);
    });

    it("should expose the name error as the field description", () => {
        renderizar({ erroNome: "Já existe uma categoria com esse nome" });

        expect(screen.getByRole("textbox", { name: "Nome" })).toHaveAccessibleDescription("Já existe uma categoria com esse nome");
    });

    it("should lock the fields and actions while the request is pending", () => {
        renderizar({ enviando: true });

        expect(screen.getByRole("textbox", { name: "Nome" })).toBeDisabled();
        for (const radio of screen.getAllByRole("radio")) expect(radio).toBeDisabled();
        expect(screen.getByRole("switch", { name: "Ativa" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Salvar" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Excluir categoria" })).toBeDisabled();
    });

    it("should focus the name again when the save ends with the sheet still open", () => {
        const props = { onMudar: vi.fn(), onFechar: vi.fn(), onSalvar: vi.fn(), onExcluir: vi.fn() };
        const { rerender } = render(<FolhaEditarCategoria form={{ ...edicaoBase, enviando: true }} {...props} />);
        expect(screen.getByRole("textbox", { name: "Nome" })).not.toHaveFocus();

        rerender(<FolhaEditarCategoria form={{ ...edicaoBase, erroNome: "Já existe uma categoria com esse nome" }} {...props} />);
        expect(screen.getByRole("textbox", { name: "Nome" })).toHaveFocus();
    });
});
