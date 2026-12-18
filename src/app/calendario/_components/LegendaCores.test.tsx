import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LegendaCores } from "./LegendaCores";

describe("LegendaCores", () => {
    it("should show the full legend texts", () => {
        render(<LegendaCores />);

        const itens = within(screen.getByRole("list", { name: "Legenda" })).getAllByRole("listitem");
        expect(itens.map((item) => item.textContent)).toEqual([
            "despesa a pagar", "receita a receber", "despesa vencida", "receita atrasada", "despesa paga", "receita recebida",
        ]);
    });

    it("should show the short legend texts", () => {
        render(<LegendaCores curta />);

        const itens = within(screen.getByRole("list", { name: "Legenda" })).getAllByRole("listitem");
        expect(itens.map((item) => item.textContent)).toEqual(["A pagar", "A receber", "Vencida", "Atrasada", "Paga", "Recebida"]);
    });
});
