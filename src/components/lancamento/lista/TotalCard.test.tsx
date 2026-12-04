import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it } from "vitest";
import { TotalCard } from "./TotalCard";

const dados = { total: 6000, pago: 4800, pendente: 1200 };
const estilos = { className: "bg-lima", classesBarra: ["bg-primary/85", "bg-white/75"] } satisfies
    Pick<ComponentProps<typeof TotalCard>, "className" | "classesBarra">;
const rotulos: [string, string] = ["Já recebido", "Ainda a receber"];

describe("TotalCard", () => {
    it("should show the month total split into received and pending", () => {
        render(<TotalCard titulo="Receitas do mês" dados={dados} erro={false} rotulos={rotulos} {...estilos}>
            <span>3 receitas</span>
            <span>Média por receita <b>R$ 2.000,00</b></span>
        </TotalCard>);

        expect(screen.getByRole("heading", { name: "Receitas do mês" })).toBeVisible();
        expect(screen.getByText("6.000", { exact: false })).toHaveTextContent("R$ 6.000,00");
        expect(screen.getByText("Já recebido")).toHaveTextContent("R$ 4.800,00");
        expect(screen.getByText("Ainda a receber")).toHaveTextContent("R$ 1.200,00");
        expect(screen.getByText("3 receitas")).toBeVisible();
        expect(screen.getByText("Média por receita")).toHaveTextContent("R$ 2.000,00");
    });

    it("should show both supplied labels and the content below the split", () => {
        render(<TotalCard titulo="Despesas do mês" dados={dados} rotulos={["Já pago", "Ainda a pagar"]}
            erro={false} {...estilos}>
            <span>3 despesas</span>
        </TotalCard>);

        expect(screen.getByText("Já pago")).toHaveTextContent("R$ 4.800,00");
        expect(screen.getByText("Ainda a pagar")).toHaveTextContent("R$ 1.200,00");
        expect(screen.getByText("3 despesas")).toBeVisible();
    });

    it("should title the card by period and show loading until the data arrives", () => {
        render(<TotalCard titulo="Receitas do período" erro={false} rotulos={rotulos} {...estilos} />);

        expect(screen.getByRole("heading", { name: "Receitas do período" })).toBeVisible();
        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
    });

    it("should tell when the total could not be loaded", () => {
        render(<TotalCard titulo="Receitas do mês" erro rotulos={rotulos} {...estilos} />);
        expect(screen.getByText("Não foi possível carregar")).toBeVisible();
    });
});
