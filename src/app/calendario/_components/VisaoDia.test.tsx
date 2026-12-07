import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { porDia } from "../calendarioUtils";
import { MesPequeno } from "./MesPequeno";
import { VisaoDia } from "./VisaoDia";

const hoje = "2026-12-15";

const internet: ContaCalendario = {
    id: 1, tipo: "despesa", descricao: "Internet", categoria: "Contas fixas", valor: 189.9, data: hoje, observacoes: "",
};
const retifica: ContaCalendario = { ...internet, id: 2, tipo: "receita", descricao: "Retífica", categoria: "Serviços", valor: 4340 };

function renderizar(contas: ContaCalendario[], referencia = hoje) {
    const handlers = { onAbrirConta: vi.fn(), onBaixar: vi.fn(), onNovo: vi.fn() };
    render(<VisaoDia referencia={referencia} hoje={hoje} contas={contas} {...handlers} />);
    return handlers;
}

describe("VisaoDia", () => {
    it("should show the date, the weekday and the totals", () => {
        renderizar([internet, retifica]);

        expect(screen.getByRole("heading", { name: "15 de dezembro · hoje" })).toBeInTheDocument();
        expect(screen.getByText("terça-feira")).toBeInTheDocument();
        expect(screen.getByText("A pagar").parentElement).toHaveTextContent("R$ 189,90");
        expect(screen.getByText("A receber").parentElement).toHaveTextContent("R$ 4.340,00");
    });

    it("should list the accounts in wide rows with Paguei or Recebi", async () => {
        const { onBaixar, onAbrirConta } = renderizar([internet, retifica]);

        expect(screen.getByText("− R$ 189,90")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Recebi" }));
        expect(onBaixar).toHaveBeenCalledWith(retifica);
        await userEvent.click(screen.getByRole("button", { name: /^Internet/ }));
        expect(onAbrirConta).toHaveBeenCalledWith(internet);
    });

    it("should add a new entry on the day and say when nothing is pending", async () => {
        const { onNovo } = renderizar([], "2026-12-16");

        expect(screen.getByText("Nada pendente neste dia.")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Despesa neste dia" }));
        expect(onNovo).toHaveBeenCalledWith("despesa");
        await userEvent.click(screen.getByRole("button", { name: "Receita neste dia" }));
        expect(onNovo).toHaveBeenCalledWith("receita");
    });
});

describe("MesPequeno", () => {
    function renderizarMes() {
        const onSelecionarDia = vi.fn();
        render(<MesPequeno referencia={hoje} hoje={hoje} onSelecionarDia={onSelecionarDia}
            contasPorDia={porDia([internet, retifica, { ...internet, id: 3, data: "2026-12-17" }])} />);
        return onSelecionarDia;
    }

    it("should jump to the clicked day", async () => {
        const onSelecionarDia = renderizarMes();

        await userEvent.click(screen.getByRole("button", { name: /22 de dezembro/ }));

        expect(onSelecionarDia).toHaveBeenCalledWith("2026-12-22");
    });

    it("should mark the days with accounts by type", () => {
        renderizarMes();

        expect(screen.getByRole("button", { name: /15 de dezembro/ })).toHaveAttribute("data-contas", "ambas");
        expect(screen.getByRole("button", { name: /17 de dezembro/ })).toHaveAttribute("data-contas", "despesa");
        expect(screen.getByRole("button", { name: /16 de dezembro/ })).not.toHaveAttribute("data-contas");
    });
});
