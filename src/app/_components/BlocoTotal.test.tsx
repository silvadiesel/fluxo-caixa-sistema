import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BlocoTotal } from "./BlocoTotal";

describe("BlocoTotal", () => {
    it("mostra o rótulo, o valor, os selos, o texto e o conteúdo extra", () => {
        render(
            <BlocoTotal
                rotulo="A receber"
                valor="R$ 12.400,00"
                texto="5 receitas pendentes"
                selos={[{ texto: "2 em atraso", tom: "ruim" }, { texto: "▲ 12%", tom: "bom" }]}
                carregando={false}
            >
                <a href="/receita">Ver receitas</a>
            </BlocoTotal>,
        );

        const bloco = screen.getByRole("region", { name: "A receber" });
        expect(bloco).toHaveTextContent("R$ 12.400,00");
        expect(screen.getByText("5 receitas pendentes")).toBeInTheDocument();
        expect(screen.getByText("2 em atraso")).toBeInTheDocument();
        expect(screen.getByText("▲ 12%")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Ver receitas" })).toBeInTheDocument();
    });

    it("anuncia o carregamento no lugar do valor e mostra o valor quando ele chega", () => {
        const { rerender } = render(
            <BlocoTotal rotulo="A pagar" valor="—" texto="" carregando />,
        );

        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
        expect(screen.queryByText("—")).toBeNull();

        rerender(<BlocoTotal rotulo="A pagar" valor="R$ 9.870,00" texto="7 despesas pendentes" carregando={false} />);

        expect(screen.queryByRole("status")).toBeNull();
        expect(screen.getByRole("region", { name: "A pagar" })).toHaveTextContent("R$ 9.870,00");
        expect(screen.getByText("7 despesas pendentes")).toBeInTheDocument();
    });
});
