import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ValorAnotado } from "@/lib/types/investimento.types";
import type { FormInvestimento } from "../useFormInvestimento";
import { InvestimentoModal } from "./InvestimentoModal";

const novo: FormInvestimento = { modo: "novo", nome: "", tipo: "cofrinho", valor: "", data: "2026-12-19", enviando: false, correcao: null };
const edicao: FormInvestimento = { ...novo, modo: "editar", id: 2, nome: "CDB Inter", tipo: "renda_fixa" };
const valores: ValorAnotado[] = [{ id: 5, valor: 12500, data: "2026-12-10" }, { id: 4, valor: 8000, data: "2026-09-01" }];

function handlers() {
    return {
        onMudar: vi.fn(), onFechar: vi.fn(), onSalvar: vi.fn(),
        onCorrigir: vi.fn(), onMudarCorrecao: vi.fn(), onSalvarCorrecao: vi.fn(), onCancelarCorrecao: vi.fn(),
        onExcluirValor: vi.fn(), onExcluir: vi.fn(), hoje: "2026-12-19",
    };
}

describe("InvestimentoModal", () => {
    it("should ask for name, type, today's value and date in a new investment", async () => {
        const h = handlers();
        render(<InvestimentoModal form={novo} valores={[]} larga {...h} />);

        expect(screen.getByRole("dialog", { name: "Novo investimento" })).toBeVisible();
        expect(screen.getByRole("button", { name: "Cofrinho" })).toHaveAttribute("aria-pressed", "true");
        await userEvent.click(screen.getByRole("button", { name: "Renda fixa" }));
        expect(h.onMudar).toHaveBeenCalledWith({ tipo: "renda_fixa" });
        await userEvent.type(screen.getByLabelText("Quanto tem hoje *"), "5");
        expect(h.onMudar).toHaveBeenCalledWith({ valor: "5" });
        expect(screen.getByRole("button", { name: "Data" })).toHaveTextContent("19/12/2026");
        await userEvent.click(screen.getByRole("button", { name: "Adicionar investimento" }));
        expect(h.onSalvar).toHaveBeenCalled();
    });

    it("should show the field errors", () => {
        render(<InvestimentoModal form={{ ...novo, erroNome: "Informe o nome.", erroValor: "Informe quanto tem hoje." }} valores={[]} larga {...handlers()} />);
        expect(screen.getByText("Informe o nome.")).toBeVisible();
        expect(screen.getByText("Informe quanto tem hoje.")).toBeVisible();
    });

    it("should list the written values with correct and delete in the edit", async () => {
        const h = handlers();
        render(<InvestimentoModal form={edicao} valores={valores} larga {...h} />);

        const lista = within(screen.getByRole("list", { name: "Valores anotados" }));
        expect(lista.getByText("primeiro valor")).toBeVisible();
        await userEvent.click(lista.getByRole("button", { name: "Corrigir o valor de 10/12/2026" }));
        expect(h.onCorrigir).toHaveBeenCalledWith(5);
        await userEvent.click(lista.getByRole("button", { name: "Excluir o valor de 01/09/2026" }));
        expect(h.onExcluirValor).toHaveBeenCalledWith(4);
        expect(screen.queryByLabelText("Quanto tem hoje *")).not.toBeInTheDocument();
    });

    it("should not offer to delete the only value", () => {
        render(<InvestimentoModal form={edicao} valores={[valores[0]]} larga {...handlers()} />);
        expect(screen.queryByRole("button", { name: /Excluir o valor/ })).not.toBeInTheDocument();
    });

    it("should take the corrected value in the row", async () => {
        const h = handlers();
        render(<InvestimentoModal form={{ ...edicao, correcao: { valorId: 5, valor: "12.500,00", enviando: false } }} valores={valores} larga {...h} />);

        await userEvent.type(screen.getByLabelText("Valor de 10/12/2026"), "{Enter}");
        expect(h.onSalvarCorrecao).toHaveBeenCalled();
        expect(h.onSalvar).not.toHaveBeenCalled();
    });

    it("should offer to delete the investment from the edit sheet on the phone", async () => {
        const h = handlers();
        render(<InvestimentoModal form={edicao} valores={valores} larga={false} {...h} />);

        await userEvent.click(screen.getByRole("button", { name: "Excluir investimento" }));
        expect(h.onExcluir).toHaveBeenCalledWith(2);
    });
});
