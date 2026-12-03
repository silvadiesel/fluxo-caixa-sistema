import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { LinhaReceita } from "./LinhaReceita";

function montarReceita(dados: Partial<ReceitaDadosUI> = {}) {
    const receita: ReceitaDadosUI = {
        id: 1, usuarioId: 1, descricao: "Revisão", categoria: "Serviços",
        status: "Pendente", data: "2026-12-14", valor: 1_250_000, ...dados,
    };
    const acoes = { onReceber: vi.fn(), onEditar: vi.fn(), onExcluir: vi.fn() };
    render(<LinhaReceita receita={receita} hoje="2026-12-15" {...acoes} />);
    return acoes;
}

describe("LinhaReceita", () => {
    it("should show an overdue receipt from this month and offer to mark it as received", async () => {
        const { onReceber } = montarReceita();

        expect(screen.getByText("Atrasada")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Recebi" }));
        expect(onReceber).toHaveBeenCalledOnce();
    });

    it("should include the month in the status for older overdue receipts", () => {
        montarReceita({ data: "2026-10-10" });
        expect(screen.getByText("Atrasada · out")).toBeVisible();
    });

    it.each(["Recebido", "Cancelado"] as const)(
        "should hide the receive action for a receipt with status %s",
        (status) => {
            montarReceita({ status });
            expect(screen.getByText(status)).toBeVisible();
            expect(screen.queryByRole("button", { name: "Recebi" })).not.toBeInTheDocument();
        },
    );

    it("should show the installment number on its own badge", () => {
        montarReceita({ descricao: "Revisão (2/3)" });
        expect(screen.getByText("parcela 2/3")).toBeVisible();
    });

    it("should show the note after the description and expose the full text", () => {
        const observacoes = "a".repeat(150);
        montarReceita({ observacoes });

        const descricao = screen.getByText("Revisão");
        const observacao = screen.getByTitle(observacoes);
        expect(observacao).toBeVisible();
        expect(observacao).toHaveTextContent(observacoes);
        expect(descricao.compareDocumentPosition(observacao) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it("should edit the receipt and delete it only after confirmation", async () => {
        const { onEditar, onExcluir } = montarReceita();
        const user = userEvent.setup();

        await user.click(screen.getByRole("button", { name: "Editar" }));
        expect(onEditar).toHaveBeenCalledOnce();

        await user.click(screen.getByRole("button", { name: "Excluir" }));
        expect(onExcluir).not.toHaveBeenCalled();
        const modal = screen.getByRole("dialog", { name: "Confirmar Exclusão" });
        await user.click(within(modal).getByRole("button", { name: "Excluir" }));
        expect(onExcluir).toHaveBeenCalledOnce();
    });

    it("should show the full amount with the income sign", () => {
        montarReceita();
        expect(screen.getByText("+ R$ 1.250.000,00")).toBeVisible();
    });
});
