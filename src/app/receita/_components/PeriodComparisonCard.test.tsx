import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ComparacaoPeriodo } from "@/lib/utils/listaLancamentos";
import { PeriodComparisonCard } from "./PeriodComparisonCard";

const barras = [
    { mes: "2026-11", pago: 4000, altura: 83, atual: false },
    { mes: "2026-12", pago: 4800, altura: 100, atual: true },
];

describe("PeriodComparisonCard", () => {
    it("should compare the month with the previous one", () => {
        render(<PeriodComparisonCard umMes erro={false} comparacao={{ diferenca: 800, variacao: 20, barras }} />);

        expect(screen.getByRole("heading", { name: "Comparação com o mês anterior" })).toBeVisible();
        expect(screen.getByText("+ R$ 800,00")).toBeVisible();
        expect(screen.getByText("▲ 20%")).toBeVisible();
        expect(screen.getByRole("list", { name: "Recebido nos últimos seis meses" })).toHaveTextContent("nov R$ 4.000,00dez R$ 4.800,00");
    });

    it("should show a decrease with the minus sign", () => {
        render(<PeriodComparisonCard umMes={false} erro={false} comparacao={{ diferenca: -800, variacao: -20, barras }} />);

        expect(screen.getByRole("heading", { name: "Comparação com o período anterior" })).toBeVisible();
        expect(screen.getByText("− R$ 800,00")).toBeVisible();
        expect(screen.getByText("▼ 20%")).toBeVisible();
    });

    it("should show a dash without a percentage when the previous period has no base", () => {
        const semBase: ComparacaoPeriodo = { diferenca: null, variacao: null, barras };
        render(<PeriodComparisonCard umMes erro={false} comparacao={semBase} />);

        expect(screen.getByText("—")).toBeVisible();
        expect(screen.queryByText(/%$/)).not.toBeInTheDocument();
    });

    it("should show loading dots until the comparison arrives", () => {
        render(<PeriodComparisonCard umMes erro={false} />);
        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
    });
});
