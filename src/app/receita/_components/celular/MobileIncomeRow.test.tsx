import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { linhaDaReceita } from "../../utils";
import { MobileIncomeRow } from "./MobileIncomeRow";

function montar(dados: Partial<ReceitaDadosUI> = {}) {
    const receita: ReceitaDadosUI = {
        id: 1, usuarioId: 1, data: "2026-12-15", descricao: "Revisão de motor",
        categoria: "Serviços", valor: 4800, status: "Pendente", ...dados,
    };
    const linha = linhaDaReceita(receita, "2026-12-15");
    const acoes = { onAbrirConta: vi.fn(), onReceber: vi.fn() };
    render(<ul><MobileIncomeRow linha={linha} {...acoes} /></ul>);
    return { ...acoes, receita, linha, user: userEvent.setup() };
}

describe("MobileIncomeRow", () => {
    it("should open the receipt and offer to receive it", async () => {
        const { onAbrirConta, onReceber, receita, linha, user } = montar();

        await user.click(screen.getByRole("button", { name: /^Revisão de motor/ }));
        expect(onAbrirConta).toHaveBeenCalledExactlyOnceWith(linha);

        await user.click(screen.getByRole("button", { name: "Receber Revisão de motor" }));
        expect(onReceber).toHaveBeenCalledExactlyOnceWith(receita);
    });

    it("should show the status instead of the receive action once received", () => {
        montar({ status: "Recebido" });

        expect(screen.getByRole("img", { name: "Recebido" })).toBeVisible();
        expect(screen.queryByRole("button", { name: "Receber Revisão de motor" })).not.toBeInTheDocument();
        expect(screen.getByText("R$ 4.800,00")).toBeVisible();
    });
});
