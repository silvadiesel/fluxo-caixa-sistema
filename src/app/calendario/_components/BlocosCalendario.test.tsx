import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { CalendarioResposta } from "@/lib/types/calendario.types";
import { BlocosCalendario } from "./BlocosCalendario";

const totais: CalendarioResposta["totais"] = {
    vencidas: { valor: 1250.5, quantidade: 3 },
    proximas7Dias: { valor: 980, quantidade: 1 },
    despesasDoMes: { valor: 7430.25, quantidade: 12 },
    aReceberNoMes: { valor: 15200, quantidade: 4, atrasadas: 2 },
};

const titulos = ["Despesas vencidas", "Próximas (7 dias)", "Falta pagar no mês", "Falta receber no mês"];

describe("BlocosCalendario", () => {
    it("should show each block with its value and text", () => {
        render(<BlocosCalendario totais={totais} erro={false} />);

        expect(screen.getByRole("heading", { name: "Despesas vencidas" }).parentElement).toHaveTextContent("R$ 1.250,50");
        expect(screen.getByText("Requer atenção imediata")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Próximas (7 dias)" }).parentElement).toHaveTextContent("R$ 980,00");
        expect(screen.getByText("1 despesa")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Falta pagar no mês" }).parentElement).toHaveTextContent("R$ 7.430,25");
        expect(screen.getByText("Despesas pendentes do mês atual")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Falta receber no mês" }).parentElement).toHaveTextContent("R$ 15.200,00");
        expect(screen.getByText("4 receitas pendentes · 2 atrasadas")).toBeInTheDocument();
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("should show the loading dots while the totals load", () => {
        render(<BlocosCalendario totais={undefined} erro={false} />);

        expect(screen.getAllByRole("status")).toHaveLength(4);
        expect(screen.queryByText("R$ 0,00")).not.toBeInTheDocument();
        expect(screen.queryByText("—")).not.toBeInTheDocument();
    });

    it("should show a dash in each block when the totals fail to load", () => {
        render(<BlocosCalendario totais={undefined} erro />);

        for (const titulo of titulos) {
            expect(screen.getByRole("heading", { name: titulo }).parentElement).toHaveTextContent("—");
        }
        expect(screen.getAllByText("—")).toHaveLength(4);
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
        expect(screen.queryByText("R$ 0,00")).not.toBeInTheDocument();
    });
});
