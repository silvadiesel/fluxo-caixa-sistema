import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { DicasTela } from "@/lib/hooks/lancamento/useDicas";
import { DicasSheet } from "./DicasSheet";

const dicas: DicasTela = {
    lista: [{ tipo: "maior", descricao: "Folha de pagamento", valor: 18600, data: "2026-12-10" }],
    erro: false, nomeDoMes: "dezembro", nomeDoMesAnterior: "novembro", lancar: vi.fn(), verCategoria: vi.fn(),
};

describe("DicasSheet", () => {
    it("should show the tips of the month and close", async () => {
        const onOpenChange = vi.fn();
        render(<DicasSheet open onOpenChange={onOpenChange} tipo="despesa" dicas={dicas} />);

        expect(screen.getByRole("dialog", { name: "Dicas do mês atual (dezembro)" })).toBeVisible();
        expect(screen.getByText(/Seu maior gasto do mês foi/)).toBeVisible();

        await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });
});
