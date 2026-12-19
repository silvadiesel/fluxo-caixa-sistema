import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { diasDaLista, diasDoCalendario } from "../calendarioUtils";
import { VisaoLista } from "./VisaoLista";

const hoje = "2026-12-15";

let proximoId = 1;
function conta(dados: Partial<ContaCalendario>): ContaCalendario {
    return {
        id: proximoId++, tipo: "despesa", descricao: "Conta", categoria: "Geral", valor: 100,
        data: hoje, status: "pendente", observacoes: "", ...dados,
    };
}

function renderizar(contas: ContaCalendario[]) {
    render(<VisaoLista hoje={hoje} dias={diasDaLista(hoje, diasDoCalendario(contas, hoje))}
        onAbrirConta={vi.fn()} onBaixar={vi.fn()} />);
}

describe("VisaoLista", () => {
    it("should group the month's accounts by day, in order, with the day total", () => {
        renderizar([
            conta({ descricao: "Aluguel", data: "2026-12-17", valor: 4200 }),
            conta({ descricao: "Internet", valor: 189.9 }),
            conta({ tipo: "receita", descricao: "Retífica", valor: 4340 }),
        ]);

        const dias = screen.getAllByRole("heading", { level: 3 });
        expect(dias.map((d) => d.textContent)).toEqual(["15 de dezembroterça-feira · hoje", "17 de dezembroquinta-feira"]);
        expect(dias[0].parentElement).toHaveTextContent("falta pagar 189,90 · falta receber 4.340");
        expect(dias[1].parentElement).toHaveTextContent("falta pagar 4.200");
        expect(screen.getAllByText(/^(Internet|Retífica|Aluguel)$/).map((nome) => nome.textContent))
            .toEqual(["Internet", "Retífica", "Aluguel"]);
    });

    it("should leave out the grid days from other months", () => {
        renderizar([conta({ descricao: "Novembro", data: "2026-11-29" }), conta({ descricao: "Janeiro", data: "2027-01-01" })]);

        expect(screen.queryByText("Novembro")).not.toBeInTheDocument();
        expect(screen.queryByText("Janeiro")).not.toBeInTheDocument();
        expect(screen.getByText("Nenhuma conta neste mês.")).toBeInTheDocument();
    });
});
