import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { diaCalendario, diasDoCalendario } from "../calendarioUtils";
import { VisaoMes } from "./VisaoMes";

const hoje = "2026-12-15";

let proximoId = 1;
function conta(dados: Partial<ContaCalendario>): ContaCalendario {
    return {
        id: proximoId++, tipo: "despesa", descricao: "Conta", categoria: "Geral", valor: 100,
        data: "2026-12-22", observacoes: "", ...dados,
    };
}

const internet = conta({ descricao: "Internet", valor: 189.9, data: "2026-12-17" });
const aluguel = conta({ descricao: "Aluguel do galpão", valor: 4200, data: "2026-12-17" });
const diaCheio = [
    ...[2150, 890, 640, 420, 210, 185].map((valor) => conta({ valor, data: "2026-12-22" })),
    conta({ tipo: "receita", valor: 760, data: "2026-12-22" }),
    conta({ tipo: "receita", valor: 380, data: "2026-12-22" }),
];

function renderizar(contas: ContaCalendario[], referencia = hoje) {
    const onSelecionarDia = vi.fn();
    const onAbrirConta = vi.fn();
    const onAbrirLista = vi.fn();
    const dias = diasDoCalendario(contas, hoje);
    render(
        <VisaoMes referencia={referencia} hoje={hoje} diaDe={(data) => dias.get(data) ?? diaCalendario(data)}
            onSelecionarDia={onSelecionarDia} onAbrirConta={onAbrirConta} onAbrirLista={onAbrirLista} />,
    );
    return { onSelecionarDia, onAbrirConta, onAbrirLista };
}

const celula = (data: string) => document.querySelector(`[data-day="${data}"]`) as HTMLElement;

describe("VisaoMes", () => {
    it("should show one label per account when the day has up to 2", () => {
        renderizar([internet, aluguel]);

        const dia = within(celula("2026-12-17"));
        expect(dia.getByRole("button", { name: "189,90 Internet" })).toHaveAttribute("title", "Internet");
        expect(dia.getByRole("button", { name: "4.200 Aluguel do galpão" })).toBeInTheDocument();
    });

    it("should summarize a full day by type instead of naming the accounts", () => {
        renderizar(diaCheio);

        const dia = within(celula("2026-12-22"));
        expect(dia.getByRole("button", { name: "4.495 6 despesas" })).toBeInTheDocument();
        expect(dia.getByRole("button", { name: "1.140 2 receitas" })).toBeInTheDocument();
        expect(dia.queryByText(/Conta/)).not.toBeInTheDocument();
    });

    it("should paint the summary as overdue when one of the expenses is overdue", () => {
        renderizar([...diaCheio, conta({ data: "2026-12-14" }), conta({ data: "2026-12-14" }), conta({ data: "2026-12-14" })]);

        const resumo = within(celula("2026-12-14")).getByRole("button", { name: "300 3 despesas" });
        expect(resumo).toHaveAttribute("data-situacao", "vencida");
        expect(within(celula("2026-12-22")).getByRole("button", { name: "4.495 6 despesas" }))
            .toHaveAttribute("data-situacao", "aPagar");
    });

    it("should select the day when its number is clicked", async () => {
        const { onSelecionarDia, onAbrirConta } = renderizar([internet]);

        await userEvent.click(screen.getByRole("button", { name: /17 de dezembro de 2026/ }));

        expect(onSelecionarDia).toHaveBeenCalledWith("2026-12-17");
        expect(onAbrirConta).not.toHaveBeenCalled();
    });

    it("should open the account without selecting the day when a label is clicked", async () => {
        const { onSelecionarDia, onAbrirConta } = renderizar([internet]);

        await userEvent.click(screen.getByRole("button", { name: "189,90 Internet" }));

        expect(onAbrirConta).toHaveBeenCalledWith(expect.objectContaining(internet));
        expect(onSelecionarDia).not.toHaveBeenCalled();
    });

    it("should open the list of that type when a full-day summary is clicked", async () => {
        const { onSelecionarDia, onAbrirConta, onAbrirLista } = renderizar(diaCheio);

        await userEvent.click(screen.getByRole("button", { name: "1.140 2 receitas" }));
        expect(onAbrirLista).toHaveBeenCalledExactlyOnceWith({ data: "2026-12-22", tipo: "receita" });

        await userEvent.click(screen.getByRole("button", { name: "4.495 6 despesas" }));
        expect(onAbrirLista).toHaveBeenLastCalledWith({ data: "2026-12-22", tipo: "despesa" });
        expect(onSelecionarDia).not.toHaveBeenCalled();
        expect(onAbrirConta).not.toHaveBeenCalled();
    });

    it("should show the legend with the four colors", () => {
        renderizar([]);

        const legenda = within(screen.getByRole("list", { name: "Legenda" }));
        for (const texto of ["despesa a pagar", "receita a receber", "despesa vencida", "receita atrasada"]) {
            expect(legenda.getByText(texto)).toBeInTheDocument();
        }
    });
});
