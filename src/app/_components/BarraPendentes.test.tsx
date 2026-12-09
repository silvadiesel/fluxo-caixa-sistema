import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BarraPendentes } from "./BarraPendentes";

describe("BarraPendentes", () => {
    it("com valores a receber e a pagar, a legenda mostra os dois", () => {
        render(<BarraPendentes aReceber={12400} aPagar={9870} />);

        expect(screen.getByText("a receber")).toBeInTheDocument();
        expect(screen.getByText("a pagar")).toBeInTheDocument();
    });

    it("a legenda mostra só o lado que tem valor", () => {
        render(<BarraPendentes aReceber={0} aPagar={9870} />);

        expect(screen.queryByText("a receber")).not.toBeInTheDocument();
        expect(screen.getByText("a pagar")).toBeInTheDocument();
    });

    it("sem nada a receber nem a pagar, a barra não aparece", () => {
        const { container } = render(<BarraPendentes aReceber={0} aPagar={-50} />);

        expect(container).toBeEmptyDOMElement();
    });
});
