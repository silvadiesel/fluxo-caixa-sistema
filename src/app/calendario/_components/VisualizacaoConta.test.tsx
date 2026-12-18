import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { contaNaTela } from "../calendarioUtils";
import { VisualizacaoConta } from "./VisualizacaoConta";

const hoje = "2026-12-15";

const internet: ContaCalendario = {
    id: 1, tipo: "despesa", status: "pendente", descricao: "Internet", categoria: "Contas fixas", valor: 189.9,
    data: "2026-12-14", observacoes: "Boleto chega por e-mail",
};

function renderizar(conta: ContaCalendario) {
    const handlers = { onFechar: vi.fn(), onEditar: vi.fn(), onBaixar: vi.fn() };
    render(<VisualizacaoConta conta={contaNaTela(conta, hoje)} {...handlers} />);
    return handlers;
}

const caixa = () => within(screen.getByRole("dialog"));

describe("VisualizacaoConta", () => {
    it("should show a paid account read-only, with its date and the Paga status", () => {
        renderizar({ ...internet, status: "pago" });

        expect(caixa().getByText("14 de dezembro de 2026")).toBeInTheDocument();
        expect(caixa().getByText("Paga")).toBeInTheDocument();
        for (const nome of ["Editar", "Paguei"]) {
            expect(caixa().queryByRole("button", { name: nome })).not.toBeInTheDocument();
        }
    });

    it("should show every field of the account", () => {
        renderizar(internet);

        const caixa = screen.getByRole("dialog", { name: "Internet" });
        expect(caixa).toHaveTextContent("Despesa");
        expect(caixa).toHaveTextContent("− R$ 189,90");
        for (const texto of ["Data", "14 de dezembro de 2026 · 1 dia de atraso", "Categoria", "Contas fixas",
            "Status", "Vencida", "Observações", "Boleto chega por e-mail"]) {
            expect(within(caixa).getByText(texto)).toBeInTheDocument();
        }
    });

    it("should close, edit and settle", async () => {
        const { onFechar, onEditar, onBaixar } = renderizar(internet);

        await userEvent.click(screen.getByRole("button", { name: "Editar" }));
        expect(onEditar).toHaveBeenCalledWith(contaNaTela(internet, hoje));

        await userEvent.click(screen.getByRole("button", { name: "Paguei" }));
        expect(onBaixar).toHaveBeenCalledWith(contaNaTela(internet, hoje));

        await userEvent.click(screen.getAllByRole("button", { name: "Fechar" })[0]);
        expect(onFechar).toHaveBeenCalled();
    });

    it("should say Recebi and Pendente for an income due later, with a dash when there are no notes", () => {
        renderizar({ ...internet, tipo: "receita", descricao: "Retífica", data: "2026-12-17", observacoes: "" });

        expect(screen.getByRole("button", { name: "Recebi" })).toBeInTheDocument();
        expect(screen.getByRole("dialog")).toHaveTextContent("+ R$ 189,90");
        expect(caixa().getByText("17 de dezembro de 2026 · em 2 dias")).toBeInTheDocument();
        expect(caixa().getByText("Pendente")).toBeInTheDocument();
        expect(caixa().getByText("—")).toBeInTheDocument();
    });
});
