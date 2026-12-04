import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { IncomeCards } from "./IncomeCards";

describe("IncomeCards", () => {
    it("should show the income breakdown, categories and comparison", () => {
        render(<IncomeCards umMes erro={false} selecionada="todas" onSelecionar={vi.fn()}
            periodo={{ total: 6000, pago: 4800, pendente: 1200, quantidade: 3, media: 2000 }}
            categorias={[{ categoria: "Serviços", valor: 6000, largura: 100, variacao: null }]}
            comparacao={{ diferenca: 800, variacao: 20, barras: [{ mes: "2026-12", pago: 4800, altura: 100, atual: true }] }}
        />);

        const total = within(screen.getByRole("region", { name: "Receitas do mês" }));
        expect(total.getByText("Já recebido")).toHaveTextContent("R$ 4.800,00");
        expect(total.getByText("Ainda a receber")).toHaveTextContent("R$ 1.200,00");
        expect(total.getByText("3 receitas")).toBeVisible();
        expect(total.getByText("Média por receita")).toHaveTextContent("R$ 2.000,00");

        const categorias = within(screen.getByRole("region", { name: "Receitas por categoria" }));
        expect(categorias.getByRole("button", { name: /^Serviços R\$\s6\.000,00$/ })).toBeVisible();
        expect(categorias.queryByText(/Categoria com maior receita/)).not.toBeInTheDocument();

        const comparacao = within(screen.getByRole("region", { name: "Comparação com o mês anterior" }));
        expect(comparacao.getByText("▲ 20%")).toBeVisible();
        expect(comparacao.getByRole("list", { name: "Recebido nos últimos seis meses" })).toBeVisible();
    });
});
