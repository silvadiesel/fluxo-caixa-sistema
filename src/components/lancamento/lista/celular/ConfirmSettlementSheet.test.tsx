import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { ConfirmSettlementSheet } from "./ConfirmSettlementSheet";

const receita: ItemLista = {
    id: 1, observacoes: "", data: "2026-12-14", descricao: "Revisão de motor",
    categoria: "Serviços", valor: 4800, status: "pendente",
};

function montar() {
    const onFechar = vi.fn();
    const onConfirmar = vi.fn().mockResolvedValue(true);
    render(<ConfirmSettlementSheet item={receita} hoje="2026-12-15" titulo="Marcar como recebida?"
        subtitulo="Confira a data do recebimento." rotuloData="Recebida em" textoConfirmar="Sim, recebi"
        icone={null} iconeClassName="bg-lima" valor="R$ 4.800,00"
        onOpenChange={(aberto) => { if (!aberto) onFechar(); }} onConfirmar={onConfirmar} />);
    const acoes = { onFechar, onConfirmar };
    return { ...acoes, user: userEvent.setup() };
}

describe("ConfirmSettlementSheet", () => {
    it("should show the receipt and confirm it as received today", async () => {
        const { onConfirmar, onFechar, user } = montar();

        expect(screen.getByText("Revisão de motor")).toBeVisible();
        expect(screen.getByText("Serviços · Ontem")).toBeVisible();
        expect(screen.getByText("R$ 4.800,00")).toBeVisible();
        expect(screen.getByRole("button", { name: "Recebida em Hoje, 15/12" })).toBeVisible();

        await user.click(screen.getByRole("button", { name: "Sim, recebi" }));
        expect(onConfirmar).toHaveBeenCalledExactlyOnceWith("2026-12-15");
        expect(onFechar).toHaveBeenCalledOnce();
    });

    it("should close without confirming when the user cancels", async () => {
        const { onConfirmar, onFechar, user } = montar();

        await user.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(onFechar).toHaveBeenCalledOnce();
        expect(onConfirmar).not.toHaveBeenCalled();
    });
});
