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
        // As 6 despesas viram resumo; as 2 receitas (todas chamadas "Conta" aqui) aparecem pelo nome.
        expect(dia.getAllByRole("button", { name: / Conta$/ })).toHaveLength(2);
    });

    it("should name the accounts of a type that has up to 2 next to the other type's summary", () => {
        renderizar([...[900, 300, 100].map((valor) => conta({ valor, data: "2026-12-10" })),
            conta({ tipo: "receita", descricao: "Revisão do caminhão", valor: 405.19, data: "2026-12-10" })]);

        const dia = within(celula("2026-12-10"));
        expect(dia.getByRole("button", { name: "1.300 3 despesas" })).toBeInTheDocument();
        expect(dia.getByRole("button", { name: "405,19 Revisão do caminhão" })).toBeInTheDocument();
    });

    it("should keep at most 3 labels when the day has 2 of each type", () => {
        renderizar([conta({ descricao: "Frete", data: "2026-12-11" }), conta({ descricao: "Pneu", data: "2026-12-11" }),
            conta({ tipo: "receita", descricao: "Serviço A", data: "2026-12-11" }),
            conta({ tipo: "receita", descricao: "Serviço B", data: "2026-12-11" })]);

        const dia = within(celula("2026-12-11"));
        expect(dia.getByRole("button", { name: "200 2 despesas" })).toBeInTheDocument();
        expect(dia.getByRole("button", { name: "100 Serviço A" })).toBeInTheDocument();
        expect(dia.getByRole("button", { name: "100 Serviço B" })).toBeInTheDocument();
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

    it("should select the day when the empty area of its cell is clicked", async () => {
        const { onSelecionarDia } = renderizar([internet]);

        await userEvent.click(celula("2026-12-23"));

        expect(onSelecionarDia).toHaveBeenCalledExactlyOnceWith("2026-12-23");
    });

    it("should open the account without selecting the day when a label is clicked", async () => {
        const { onSelecionarDia, onAbrirConta } = renderizar([internet]);

        await userEvent.click(screen.getByRole("button", { name: "189,90 Internet" }));

        expect(onAbrirConta).toHaveBeenCalledWith(expect.objectContaining(internet));
        expect(onSelecionarDia).not.toHaveBeenCalled();
    });

    it("should open the list of that type when a full-day summary is clicked", async () => {
        const { onSelecionarDia, onAbrirConta, onAbrirLista } = renderizar([...diaCheio, conta({ tipo: "receita", valor: 60, data: "2026-12-22" })]);

        await userEvent.click(screen.getByRole("button", { name: "1.200 3 receitas" }));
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
