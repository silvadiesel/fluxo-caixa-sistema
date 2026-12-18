import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { diaCalendario, diasDaSemana, diasDoCalendario } from "../calendarioUtils";
import { VisaoSemana } from "./VisaoSemana";

const hoje = "2026-12-15";

let proximoId = 1;
function conta(dados: Partial<ContaCalendario>): ContaCalendario {
    return {
        id: proximoId++, tipo: "despesa", descricao: "Conta", categoria: "Geral", valor: 100,
        data: hoje, status: "pendente", observacoes: "", ...dados,
    };
}

const internet = conta({ descricao: "Internet", categoria: "Contas fixas", valor: 189.9, data: "2026-12-14" });
const retifica = conta({ tipo: "receita", descricao: "Retífica de cabeçote", valor: 4340, data: "2026-12-15" });
const frete = conta({ descricao: "Frete de peças", valor: 340, data: "2026-12-15" });

function renderizar(contas: ContaCalendario[], referencia = hoje) {
    const handlers = { onSelecionarDia: vi.fn(), onAbrirConta: vi.fn() };
    const dias = diasDoCalendario(contas, hoje);
    const semana = diasDaSemana(referencia, (data) => dias.get(data) ?? diaCalendario(data));
    render(<VisaoSemana referencia={referencia} hoje={hoje} semana={semana} {...handlers} />);
    return handlers;
}

const coluna = (dia: RegExp) => screen.getByRole("button", { name: dia }).closest("li") as HTMLElement;

describe("VisaoSemana", () => {
    it("should show 7 columns from Sunday to Saturday with the day number", () => {
        renderizar([]);

        const colunas = screen.getAllByRole("listitem");
        expect(colunas).toHaveLength(7);
        expect(colunas.map((c) => within(c).getAllByRole("button")[0].textContent))
            .toEqual(["dom13", "seg14", "ter15", "qua16", "qui17", "sex18", "sáb19"]);
    });

    it("should show the name and the signed value without the category", () => {
        renderizar([internet, retifica]);

        const segunda = within(coluna(/14 de dezembro/));
        expect(segunda.getByText("Internet")).toBeInTheDocument();
        expect(segunda.getByText("− 189,90")).toBeInTheDocument();
        expect(segunda.queryByText("Contas fixas")).not.toBeInTheDocument();
        expect(within(coluna(/15 de dezembro/)).getByText("+ 4.340,00")).toBeInTheDocument();
    });

    it("should write vencida or atrasada under an overdue account", () => {
        renderizar([internet, conta({ tipo: "receita", data: "2026-12-14" }), retifica]);

        const segunda = within(coluna(/14 de dezembro/));
        expect(segunda.getByText("vencida")).toBeInTheDocument();
        expect(segunda.getByText("atrasada")).toBeInTheDocument();
        expect(within(coluna(/15 de dezembro/)).queryByText(/vencida|atrasada/)).not.toBeInTheDocument();
    });

    it("should show what is to pay and to receive at the foot of each day", () => {
        renderizar([retifica, frete]);

        const terca = coluna(/15 de dezembro/);
        expect(within(terca).getByText("falta pagar").parentElement).toHaveTextContent("falta pagar 340");
        expect(within(terca).getByText("falta receber").parentElement).toHaveTextContent("falta receber 4.340");
    });

    it("should open the account and select the day", async () => {
        const { onSelecionarDia, onAbrirConta } = renderizar([internet]);

        await userEvent.click(screen.getByRole("button", { name: /^Internet/ }));
        expect(onAbrirConta).toHaveBeenCalledWith(expect.objectContaining(internet));
        expect(onSelecionarDia).not.toHaveBeenCalled();

        await userEvent.click(screen.getByRole("button", { name: /16 de dezembro/ }));
        expect(onSelecionarDia).toHaveBeenCalledWith("2026-12-16");
    });

    it("should cross the year in the last week of December", () => {
        renderizar([conta({ descricao: "Aluguel", data: "2027-01-02" })], "2026-12-30");

        expect(screen.getByRole("button", { name: /27 de dezembro/ })).toBeInTheDocument();
        expect(within(coluna(/2 de janeiro/)).getByText("Aluguel")).toBeInTheDocument();
    });
});
