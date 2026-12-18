import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ExpenseCards } from "./ExpenseCards";

describe("ExpenseCards", () => {
    it("should show the expense breakdown, categories with their trend and the comparison", async () => {
        const onSelecionar = vi.fn();
        render(<ExpenseCards umMes erro={false} selecionada="todas" onSelecionar={onSelecionar}
            periodo={{ total: 6000, pago: 4800, pendente: 1200, quantidade: 3, media: 2000 }}
            categorias={[
                { categoria: "Peças", valor: 4000, largura: 100, variacao: { direcao: "sobe", percentual: 18 } },
                { categoria: "Aluguel", valor: 2000, largura: 50, variacao: null },
            ]}
            comparacao={{ diferenca: 800, variacao: 20, barras: [{ mes: "2026-12", pago: 4800, altura: 100, atual: true }] }}
        />);

        const total = within(screen.getByRole("region", { name: "Despesas do mês" }));
        expect(total.getByText("Já pago")).toHaveTextContent("R$ 4.800,00");
        expect(total.getByText("Ainda a pagar")).toHaveTextContent("R$ 1.200,00");

        const categorias = within(screen.getByRole("region", { name: "Despesas por categoria" }));
        expect(categorias.getByRole("button", { name: /^Peças R\$\s4\.000,00\s?▲ 18%$/ })).toBeVisible();
        expect(categorias.getByRole("button", { name: /^Aluguel R\$\s2\.000,00\s?—$/ })).toBeVisible();
        await userEvent.click(categorias.getByRole("button", { name: /^Peças/ }));
        expect(onSelecionar).toHaveBeenCalledExactlyOnceWith("Peças");

        const comparacao = within(screen.getByRole("region", { name: "Comparação com o mês anterior" }));
        expect(comparacao.getByText("▲ 20%")).toBeVisible();
        expect(comparacao.getByRole("list", { name: "Pago nos últimos seis meses" })).toBeVisible();
    });

    it("should tell when the cards could not be loaded", () => {
        render(<ExpenseCards umMes={false} erro selecionada="todas" onSelecionar={vi.fn()} />);
        expect(screen.getByRole("region", { name: "Despesas por categoria" })).toHaveTextContent("Não foi possível carregar");
        expect(screen.getByRole("region", { name: "Comparação com o período anterior" })).toHaveTextContent("Não foi possível carregar");
    });
});
