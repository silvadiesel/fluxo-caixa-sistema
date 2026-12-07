import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { VisualizacaoConta } from "./VisualizacaoConta";

const hoje = "2026-12-15";

const internet: ContaCalendario = {
    id: 1, tipo: "despesa", descricao: "Internet", categoria: "Contas fixas", valor: 189.9,
    data: "2026-12-14", observacoes: "Boleto chega por e-mail",
};

function renderizar(conta: ContaCalendario) {
    const handlers = { onFechar: vi.fn(), onEditar: vi.fn(), onBaixar: vi.fn() };
    render(<VisualizacaoConta conta={conta} hoje={hoje} {...handlers} />);
    return handlers;
}

describe("VisualizacaoConta", () => {
    it("should show every field of the account", () => {
        renderizar(internet);

        const caixa = screen.getByRole("dialog", { name: "Internet" });
        expect(caixa).toHaveTextContent("Despesa");
        expect(caixa).toHaveTextContent("− R$ 189,90");
        expect(screen.getByText("Data").nextSibling).toHaveTextContent("14 de dezembro de 2026 · 1 dia de atraso");
        expect(screen.getByText("Categoria").nextSibling).toHaveTextContent("Contas fixas");
        expect(screen.getByText("Status").nextSibling).toHaveTextContent("Vencida");
        expect(screen.getByText("Observações").nextSibling).toHaveTextContent("Boleto chega por e-mail");
    });

    it("should close, edit and settle", async () => {
        const { onFechar, onEditar, onBaixar } = renderizar(internet);

        await userEvent.click(screen.getByRole("button", { name: "Editar" }));
        expect(onEditar).toHaveBeenCalledWith(internet);

        await userEvent.click(screen.getByRole("button", { name: "Paguei" }));
        expect(onBaixar).toHaveBeenCalledWith(internet);

        await userEvent.click(screen.getAllByRole("button", { name: "Fechar" })[0]);
        expect(onFechar).toHaveBeenCalled();
    });

    it("should say Recebi and Pendente for an income due later, with a dash when there are no notes", () => {
        renderizar({ ...internet, tipo: "receita", descricao: "Retífica", data: "2026-12-17", observacoes: "" });

        expect(screen.getByRole("button", { name: "Recebi" })).toBeInTheDocument();
        expect(screen.getByRole("dialog")).toHaveTextContent("+ R$ 189,90");
        expect(screen.getByText("Data").nextSibling).toHaveTextContent("17 de dezembro de 2026 · em 2 dias");
        expect(screen.getByText("Status").nextSibling).toHaveTextContent("Pendente");
        expect(screen.getByText("Observações").nextSibling).toHaveTextContent("—");
    });
});
