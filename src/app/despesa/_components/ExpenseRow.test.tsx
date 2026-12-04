import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { linhaDoLancamento } from "@/lib/utils/listaLancamentos";
import { ExpenseRow } from "./ExpenseRow";

function montarLinha(parcial: Partial<ItemLista> = {}) {
    const item: ItemLista = {
        id: 1, descricao: "Conta (2/3)", categoria: "Energia", valor: 1250000,
        status: "pendente", data: "2026-12-14", observacoes: "Conferir recibo",
        ...parcial,
    };
    render(<ExpenseRow linha={linhaDoLancamento(item, "2026-12-15")}
        onPagar={vi.fn()} onEditar={vi.fn()} onExcluir={vi.fn()} />);
}

it("should show an overdue expense with a payment action", () => {
    montarLinha();
    expect(screen.getByText("Vencida")).toBeVisible();
    expect(screen.getByRole("button", { name: "Paguei" })).toBeVisible();
});

it("should show the month when the expense became overdue in another month", () => {
    montarLinha({ data: "2026-11-10" });
    expect(screen.getByText("Vencida · nov")).toBeVisible();
});

it.each([["pago", "Pago"], ["cancelado", "Cancelado"]] as const)(
    "should hide the payment action for an expense with status %s",
    (status, rotulo) => {
        montarLinha({ status });
        expect(screen.getByText(rotulo)).toBeVisible();
        expect(screen.queryByRole("button", { name: "Paguei" })).not.toBeInTheDocument();
    },
);

it("should show the expense amount, installment and note", () => {
    montarLinha();
    expect(screen.getByText("− R$ 1.250.000,00")).toBeVisible();
    expect(screen.getByText("Conta")).toBeVisible();
    expect(screen.getByText("parcela 2/3")).toBeVisible();
    expect(screen.getByText("Observação: Conferir recibo")).toBeVisible();
});
