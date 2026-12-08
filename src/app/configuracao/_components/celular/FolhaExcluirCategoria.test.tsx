import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Categoria } from "@/lib/hooks/useCategorias";
import { decidirExclusao } from "../../textosCategoria";
import type { Exclusao } from "../../useTelaConfiguracao";
import { FolhaExcluirCategoria } from "./FolhaExcluirCategoria";

const categoria = (extra: Partial<Categoria>): Categoria => ({
    id: 1, usuarioId: 1, natureza: "despesa", nome: "Fornecedores", ativo: true, dreGrupo: "CUSTO_PRODUTO_SERVICO", emUso: 0, ...extra,
});
const exclusao = (extra: Partial<Categoria>): Exclusao => {
    const c = categoria(extra);
    return { natureza: "despesa", categoria: c, ...decidirExclusao("despesa", c) };
};

function renderizar(ex: Exclusao | null, onExcluir = vi.fn(async () => true)) {
    const handlers = { onOpenChange: vi.fn(), onExcluir, onDesativar: vi.fn() };
    render(<FolhaExcluirCategoria exclusao={ex} {...handlers} />);
    return handlers;
}

describe("FolhaExcluirCategoria", () => {
    it("should render nothing without an exclusion", () => {
        renderizar(null);

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should offer only Excluir for an unused category", () => {
        renderizar(exclusao({ emUso: 0 }));

        expect(screen.getByRole("dialog", { name: "Excluir categoria?" })).toBeInTheDocument();
        expect(screen.getByText("Fornecedores")).toBeInTheDocument();
        expect(screen.getByText("Nenhum lançamento usa esta categoria.")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Excluir" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Desativar" })).not.toBeInTheDocument();
    });

    it("should offer Desativar instead of Excluir for an active category in use", async () => {
        const { onDesativar } = renderizar(exclusao({ emUso: 86 }));

        expect(screen.getByText("86 lançamentos")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Excluir" })).not.toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Desativar" }));
        expect(onDesativar).toHaveBeenCalledTimes(1);
    });

    it("should offer only Cancelar for an inactive category in use", () => {
        renderizar(exclusao({ emUso: 3, ativo: false }));

        expect(screen.queryByRole("button", { name: "Excluir" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Desativar" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Cancelar" })).toBeInTheDocument();
    });

    it("should close after onExcluir resolves true", async () => {
        const { onOpenChange, onExcluir } = renderizar(exclusao({ emUso: 0 }));

        await userEvent.click(screen.getByRole("button", { name: "Excluir" }));

        expect(onExcluir).toHaveBeenCalledTimes(1);
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("should stay open when onExcluir resolves false", async () => {
        const { onOpenChange, onExcluir } = renderizar(exclusao({ emUso: 0 }), vi.fn(async () => false));

        await userEvent.click(screen.getByRole("button", { name: "Excluir" }));

        expect(onExcluir).toHaveBeenCalledTimes(1);
        expect(onOpenChange).not.toHaveBeenCalled();
        expect(screen.getByRole("dialog", { name: "Excluir categoria?" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Excluir" })).toBeEnabled();
    });
});
