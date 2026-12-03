import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IncomeTotalCard } from "./IncomeTotalCard";

const dados = { total: 6000, recebido: 4800, aReceber: 1200, quantidade: 3, media: 2000 };

describe("IncomeTotalCard", () => {
    it("should show the month total split into received and pending", () => {
        render(<IncomeTotalCard umMes dados={dados} erro={false} />);

        expect(screen.getByRole("heading", { name: "Receitas do mês" })).toBeVisible();
        expect(screen.getByText("6.000", { exact: false })).toHaveTextContent("R$ 6.000,00");
        expect(screen.getByText("Já recebido")).toHaveTextContent("R$ 4.800,00");
        expect(screen.getByText("Ainda a receber")).toHaveTextContent("R$ 1.200,00");
        expect(screen.getByText("3 receitas")).toBeVisible();
        expect(screen.getByText("Média por receita")).toHaveTextContent("R$ 2.000,00");
    });

    it("should title the card by period and show loading until the data arrives", () => {
        render(<IncomeTotalCard umMes={false} erro={false} />);

        expect(screen.getByRole("heading", { name: "Receitas do período" })).toBeVisible();
        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
    });

    it("should tell when the total could not be loaded", () => {
        render(<IncomeTotalCard umMes erro />);
        expect(screen.getByText("Não foi possível carregar")).toBeVisible();
    });
});
