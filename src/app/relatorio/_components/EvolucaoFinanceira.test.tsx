import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { payloadExemplo } from "../telaDeTeste";
import { EvolucaoFinanceira, TooltipEvolucao } from "./EvolucaoFinanceira";

describe("EvolucaoFinanceira", () => {
    it("should show the legend", () => {
        render(<EvolucaoFinanceira meses={payloadExemplo.evolucaoMensal} />);
        expect(screen.getByText("Receitas")).toBeVisible();
        expect(screen.getByText("Despesas")).toBeVisible();
    });

    it("should show the month values and the profit in the tooltip", () => {
        const [, , , , novembro] = payloadExemplo.evolucaoMensal;
        render(<TooltipEvolucao active payload={[{ payload: novembro }]} />);
        expect(screen.getByText("nov/26")).toBeVisible();
        expect(screen.getByText("R$ 75.280,00")).toBeVisible();
        expect(screen.getByText("R$ 59.365,50")).toBeVisible();
        expect(screen.getByText("Lucro")).toBeVisible();
        expect(screen.getByText("R$ 15.914,50")).toBeVisible();
    });

    it("should show nothing when the tooltip is inactive", () => {
        const { container } = render(<TooltipEvolucao active={false} payload={[]} />);
        expect(container).toBeEmptyDOMElement();
    });
});
