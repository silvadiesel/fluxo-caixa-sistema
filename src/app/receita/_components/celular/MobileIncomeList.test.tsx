import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { agruparLista } from "../../utils";
import { MobileIncomeList } from "./MobileIncomeList";

const hoje = "2026-12-15";
const receita: ReceitaDadosUI = {
    id: 1, usuarioId: 1, data: hoje, descricao: "Revisão de motor",
    categoria: "Serviços", valor: 4800, status: "Pendente",
};
const itens = [receita, { ...receita, id: 2, data: "2026-12-14", descricao: "Troca de filtro" }];
const dias = { [hoje]: { quantidade: 2, valor: 9600 }, "2026-12-14": { quantidade: 1, valor: 4800 } };

describe("MobileIncomeList", () => {
    it("should title each day and show how many entries it has", () => {
        render(<MobileIncomeList grupos={agruparLista(itens, dias, hoje, "hoje")} hoje={hoje}
            onAbrirConta={vi.fn()} onReceber={vi.fn()} />);

        expect(screen.getByRole("heading", { name: "Hoje, 15/12" })).toBeVisible();
        expect(screen.getByText("2 lançamentos")).toBeVisible();
        expect(screen.getByRole("heading", { name: "Seg, 14/12" })).toBeVisible();
        expect(screen.getByText("1 lançamento")).toBeVisible();
        expect(screen.getByText("Troca de filtro")).toBeVisible();
    });
});
