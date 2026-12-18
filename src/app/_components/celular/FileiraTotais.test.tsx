import { render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it } from "vitest";
import { FileiraTotais } from "./FileiraTotais";

function Fileira(props: Partial<ComponentProps<typeof FileiraTotais>>) {
    return (
        <FileiraTotais
            aReceber={{ valor: 12400, quantidade: 5, emAtraso: 0 }}
            aPagar={{ valor: 9870, quantidade: 7, emAtraso: 1 }}
            saldoPrevisto={25105}
            negativo={false}
            selosReceber={[{ texto: "5 pendentes", tom: "bom" }]}
            selosPagar={[{ texto: "7 pendentes", tom: "neutro" }, { texto: "1 vencida", tom: "ruim" }]}
            barra={{ aReceber: 12400, aPagar: 9870 }}
            erro={false}
            carregando={false}
            {...props}
        />
    );
}

describe("FileiraTotais", () => {
    it("cada cartão mostra o valor em reais inteiros e os selos dele", () => {
        render(<Fileira />);

        const aReceber = screen.getByRole("region", { name: "A receber" });
        expect(within(aReceber).getByText("R$ 12.400")).toBeInTheDocument();
        expect(within(aReceber).getByText("5 pendentes")).toBeInTheDocument();

        const aPagar = screen.getByRole("region", { name: "A pagar" });
        expect(within(aPagar).getByText("R$ 9.870")).toBeInTheDocument();
        expect(within(aPagar).getByText("7 pendentes")).toBeInTheDocument();
        expect(within(aPagar).getByText("1 vencida")).toBeInTheDocument();

        const previsto = screen.getByRole("region", { name: "Saldo previsto" });
        expect(within(previsto).getByText("R$ 25.105")).toBeInTheDocument();
        expect(within(previsto).getByText("com tudo pago e recebido")).toBeInTheDocument();
        expect(within(previsto).getByText("a receber")).toBeInTheDocument();
        expect(within(previsto).getByText("a pagar")).toBeInTheDocument();
    });

    it("saldo previsto negativo aparece com o sinal de menos", () => {
        render(<Fileira saldoPrevisto={-3200} negativo />);

        const previsto = screen.getByRole("region", { name: "Saldo previsto" });
        expect(within(previsto).getByText("−R$ 3.200")).toBeInTheDocument();
    });

    it("sem selos e sem barra, os cartões mostram só o valor", () => {
        render(<Fileira selosReceber={[]} selosPagar={[]} barra={null} />);

        expect(screen.queryByText("5 pendentes")).not.toBeInTheDocument();
        expect(screen.queryByText("1 vencida")).not.toBeInTheDocument();
        expect(screen.queryByText("a receber")).not.toBeInTheDocument();
        expect(screen.getByText("com tudo pago e recebido")).toBeInTheDocument();
    });

    it("antes do resumo chegar, os valores aparecem como traço", () => {
        render(<Fileira aReceber={undefined} aPagar={undefined} saldoPrevisto={null} />);

        expect(screen.getAllByText("—")).toHaveLength(3);
    });

    it("enquanto carrega, os três valores dão lugar ao esqueleto", () => {
        render(<Fileira aReceber={undefined} aPagar={undefined} saldoPrevisto={null} carregando />);

        expect(screen.getAllByRole("status")).toHaveLength(3);
        expect(screen.getAllByText("Carregando")).toHaveLength(3);
        expect(screen.queryByText("—")).not.toBeInTheDocument();
    });

    it("se o resumo falha, cada cartão avisa que não foi possível carregar no lugar dos selos", () => {
        render(<Fileira erro />);

        expect(screen.getAllByText("Não foi possível carregar")).toHaveLength(3);
        expect(screen.queryByText("5 pendentes")).not.toBeInTheDocument();
        expect(screen.queryByText("com tudo pago e recebido")).not.toBeInTheDocument();
        expect(screen.queryByText("a receber")).not.toBeInTheDocument();
    });
});
