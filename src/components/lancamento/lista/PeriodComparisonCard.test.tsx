import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ComparacaoPeriodo } from "@/lib/utils/listaLancamentos";
import { PeriodComparisonCard } from "./PeriodComparisonCard";

const estilos = {
    rotuloBarras: "Recebido nos últimos seis meses",
    rotuloValor: "Recebido",
    classesBarra: { atual: "bg-lima-forte", outras: "bg-lima/55" },
    classeSelo: (diferenca: number) => diferenca > 0 ? "bg-lima text-lime-800" : "bg-coral text-orange-800",
};

const barras = [
    { mes: "2026-11", pago: 4000, altura: 83, atual: false },
    { mes: "2026-12", pago: 4800, altura: 100, atual: true },
];

describe("PeriodComparisonCard", () => {
    it("should compare the month with the previous one", () => {
        render(<PeriodComparisonCard titulo="Comparação com o mês anterior" {...estilos} erro={false} comparacao={{ diferenca: 800, variacao: 20, barras }} />);

        expect(screen.getByRole("heading", { name: "Comparação com o mês anterior" })).toBeVisible();
        expect(screen.getByText("+ R$ 800,00")).toBeVisible();
        expect(screen.getByText("▲ 20%")).toBeVisible();
        const meses = screen.getByRole("list", { name: "Recebido nos últimos seis meses" });
        expect(within(meses).getByText("nov")).toBeVisible();
        expect(within(meses).getByText("dez")).toBeVisible();
    });

    it("should give screen readers the month and amount of each bar", () => {
        render(<PeriodComparisonCard titulo="Comparação com o mês anterior" {...estilos} erro={false} comparacao={{ diferenca: 800, variacao: 20, barras }} />);

        const meses = within(screen.getByRole("list", { name: "Recebido nos últimos seis meses" }));
        expect(meses.getAllByRole("listitem")).toHaveLength(2);
        expect(meses.getByText(/^novembro 2026: Recebido R\$\s4\.000,00$/)).toBeInTheDocument();
        expect(meses.getByText(/^dezembro 2026: Recebido R\$\s4\.800,00$/)).toBeInTheDocument();
    });

    it("should show the month and its amount in a tooltip on each bar", () => {
        render(<PeriodComparisonCard titulo="Comparação com o mês anterior" {...estilos} erro={false} comparacao={{ diferenca: 800, variacao: 20, barras }} />);

        const meses = within(screen.getByRole("list", { name: "Recebido nos últimos seis meses" }));
        const dicas = meses.getAllByRole("tooltip", { hidden: true });
        expect(dicas).toHaveLength(2);
        for (const dica of dicas) expect(dica).toHaveAttribute("aria-hidden", "true");
        expect(dicas[0]).toHaveTextContent("novembro 2026Recebido R$ 4.000,00");
        expect(dicas[1]).toHaveTextContent("dezembro 2026Recebido R$ 4.800,00");
    });

    it("should show a decrease with the minus sign", () => {
        render(<PeriodComparisonCard titulo="Comparação com o período anterior" {...estilos} erro={false} comparacao={{ diferenca: -800, variacao: -20, barras }} />);

        expect(screen.getByRole("heading", { name: "Comparação com o período anterior" })).toBeVisible();
        expect(screen.getByText("− R$ 800,00")).toBeVisible();
        expect(screen.getByText("▼ 20%")).toBeVisible();
    });

    it("should show a dash without a percentage when the previous period has no base", () => {
        const semBase: ComparacaoPeriodo = { diferenca: null, variacao: null, barras };
        render(<PeriodComparisonCard titulo="Comparação com o mês anterior" {...estilos} erro={false} comparacao={semBase} />);

        expect(screen.getByText("—")).toBeVisible();
        expect(screen.queryByText(/%$/)).not.toBeInTheDocument();
    });

    it("should show loading dots until the comparison arrives", () => {
        render(<PeriodComparisonCard titulo="Comparação com o mês anterior" {...estilos} erro={false} />);
        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
    });
});
