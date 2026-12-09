import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ItemResumo } from "@/lib/types/resumo.types";
import { ProximosVencimentos } from "./ProximosVencimentos";

const item = (dados: Partial<ItemResumo>): ItemResumo => ({
    id: 1,
    tipo: "despesa",
    descricao: "Lançamento",
    categoria: "Contas fixas",
    valor: 100,
    data: "2026-12-15",
    status: "pendente",
    ...dados,
});

const itens = [
    item({ id: 9, descricao: "Internet", valor: 189.9, data: "2026-12-14" }),
    item({ id: 3, tipo: "receita", descricao: "Frete da carreta", valor: 3200, data: "2026-12-10" }),
    item({ id: 10, descricao: "Aluguel do galpão", valor: 4200, data: "2026-12-17" }),
];

const hoje = "2026-12-15";

describe("ProximosVencimentos", () => {
    it("mostra cada vencimento com o dia, o mês e o valor com o sinal do tipo", () => {
        render(<ProximosVencimentos itens={itens} hoje={hoje} erro={false} carregando={false} />);

        const linhas = screen.getAllByRole("listitem");
        expect(linhas).toHaveLength(3);

        expect(linhas[2]).toHaveTextContent("17dez");
        expect(within(linhas[2]).getByText("Aluguel do galpão")).toBeInTheDocument();
        expect(within(linhas[2]).getByText("− R$ 4.200,00")).toBeInTheDocument();
        expect(within(linhas[1]).getByText("+ R$ 3.200,00")).toBeInTheDocument();
    });

    it("marca a despesa que passou como vencida e a receita como atrasada", () => {
        render(<ProximosVencimentos itens={itens} hoje={hoje} erro={false} carregando={false} />);

        expect(screen.getByTitle("Internet · vencida")).toBeInTheDocument();
        expect(screen.getByTitle("Frete da carreta · atrasada")).toBeInTheDocument();
        expect(screen.getByTitle("Aluguel do galpão")).toBeInTheDocument();
    });

    it("sem pendências, diz que não há nada pendente", () => {
        render(<ProximosVencimentos itens={[]} hoje={hoje} erro={false} carregando={false} />);

        expect(screen.getByText("Nada pendente.")).toBeInTheDocument();
        expect(screen.queryByRole("listitem")).toBeNull();
    });

    it("anuncia o carregamento e troca pela lista quando os vencimentos chegam", () => {
        const { rerender } = render(<ProximosVencimentos itens={undefined} hoje={hoje} erro={false} carregando />);

        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
        expect(screen.queryByRole("listitem")).toBeNull();

        rerender(<ProximosVencimentos itens={itens} hoje={hoje} erro={false} carregando={false} />);

        expect(screen.queryByRole("status")).toBeNull();
        expect(screen.getAllByRole("listitem")).toHaveLength(3);
    });

    it("se o resumo falha, avisa que não foi possível carregar", () => {
        render(<ProximosVencimentos itens={undefined} hoje={hoje} erro carregando={false} />);

        expect(screen.getByText("Não foi possível carregar")).toBeInTheDocument();
        expect(screen.queryByRole("status")).toBeNull();
    });
});
