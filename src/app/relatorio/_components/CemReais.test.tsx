import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CemReais } from "./CemReais";

const comLucro = {
    fatias: [
        { nome: "Imposto", valor: 6, classe: "bg-pendente" },
        { nome: "Custo dos serviços", valor: 25.5, classe: "bg-coral" },
        { nome: "Despesas operacionais", valor: 39.1, classe: "bg-coral-forte" },
        { nome: "Despesas financeiras", valor: 2.6, classe: "bg-divisoria" },
        { nome: "Lucro", valor: 26.8, classe: "bg-lima-forte" },
    ],
    prejuizo: null,
};

describe("CemReais", () => {
    it("should label the slices and move the small one to the end of the legend", () => {
        render(<CemReais cem={comLucro} periodo="de dezembro" />);
        expect(screen.getByText("Para onde foi a receita bruta de dezembro, do imposto até o lucro.")).toBeVisible();
        expect(screen.getByText("25,50")).toBeVisible();
        expect(screen.getByText("Lucro · e R$ 2,60 de despesas financeiras")).toBeVisible();
        expect(screen.queryByText("2,60")).not.toBeInTheDocument();
    });

    it("should give screen readers every slice with its value", () => {
        render(<CemReais cem={comLucro} periodo="de dezembro" />);
        expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
            "Imposto: R$ 6,00",
            "Custo dos serviços: R$ 25,50",
            "Despesas operacionais: R$ 39,10",
            "Despesas financeiras: R$ 2,60",
            "Lucro: R$ 26,80",
        ]);
    });

    it("should show the loss without a profit slice", () => {
        render(<CemReais periodo="de dezembro" cem={{
            fatias: comLucro.fatias.slice(0, 4).map((fatia) => ({ ...fatia, valor: fatia.valor * 1.2 })),
            prejuizo: 10,
        }} />);
        expect(screen.getByText("Prejuízo de R$ 10,00 a cada R$ 100")).toBeVisible();
        expect(screen.queryByText(/^Lucro/)).not.toBeInTheDocument();
    });

    it("should say when nothing was received", () => {
        render(<CemReais cem={null} periodo="de dezembro" />);
        expect(screen.getByText("Sem receita recebida neste período.")).toBeVisible();
    });
});

describe("CemReais without a cost", () => {
    it("should leave out the parts that were zero", () => {
        render(<CemReais periodo="de dezembro" cem={{
            fatias: [{ ...comLucro.fatias[0], valor: 0 }, ...comLucro.fatias.slice(1)],
            prejuizo: null,
        }} />);
        expect(screen.getByText("Lucro · e R$ 2,60 de despesas financeiras")).toBeVisible();
        expect(screen.queryByText("Imposto")).not.toBeInTheDocument();
        expect(screen.queryByText(/de imposto/)).not.toBeInTheDocument();
    });
});
