import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { contaNaTela, diaCalendario } from "../calendarioUtils";
import { PainelLateral } from "./PainelLateral";

const hoje = "2026-12-15";

let proximoId = 1;
function conta(dados: Partial<ContaCalendario>): ContaCalendario {
    return {
        id: proximoId++, tipo: "despesa", descricao: "Conta", categoria: "Geral", valor: 100,
        data: hoje, status: "pendente", observacoes: "", ...dados,
    };
}

const internet = conta({ descricao: "Internet", categoria: "Contas fixas", valor: 189.9 });
const retifica = conta({ tipo: "receita", descricao: "Retífica de cabeçote (3/3)", categoria: "Serviços", valor: 4340 });

const vencida = contaNaTela(
    { id: 90, tipo: "despesa", descricao: "Internet", categoria: "Contas fixas", valor: 189.9, data: "2026-12-14", status: "pendente", observacoes: "" },
    hoje,
);

const dia = (contas: ContaCalendario[], data = hoje) => diaCalendario(data, contas.map((c) => contaNaTela(c, hoje)));

function pendentes(dados: Partial<Parameters<typeof PainelLateral>[0]["pendentes"]> = {}) {
    return {
        filtro: "todas" as const, setFiltro: vi.fn(), pagina: 1, contas: [vencida], total: 8, inicio: 1, fim: 5,
        anterior: vi.fn(), proxima: vi.fn(), tentarDeNovo: vi.fn(), estado: "pronto" as const, ...dados,
    };
}

function renderizar(props: Partial<Parameters<typeof PainelLateral>[0]> = {}) {
    const handlers = { onAba: vi.fn(), onAbrir: vi.fn(), onBaixar: vi.fn(), onNovo: vi.fn() };
    render(
        <PainelLateral aba="dia" estado="pronto" hoje={hoje} referencia={hoje} dia={dia([internet, retifica])}
            pendentes={pendentes()} {...handlers} {...props} />,
    );
    return handlers;
}

describe("PainelLateral › Dia selecionado", () => {
    it("should list the paid accounts after the pending ones, faded, without counting them in what is left", () => {
        const oleo = conta({ descricao: "Óleo do motor", valor: 350, status: "pago" });
        renderizar({ dia: dia([internet, oleo, retifica]) });

        expect(screen.getByText("Falta pagar").parentElement).toHaveTextContent("R$ 189,90");
        const linhas = screen.getAllByRole("listitem");
        expect(linhas.at(-1)).toHaveTextContent("Óleo do motor");
        expect(within(linhas.at(-1)!).getByText("Paga", { selector: "span" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Paguei Óleo do motor" })).not.toBeInTheDocument();
    });

    it("should show the date, the weekday, the totals and the accounts", () => {
        renderizar();

        expect(screen.getByRole("heading", { name: "15 de dezembro · hoje" })).toBeInTheDocument();
        expect(screen.getByText("terça-feira")).toBeInTheDocument();
        expect(screen.getByText("Falta pagar").parentElement).toHaveTextContent("R$ 189,90");
        expect(screen.getByText("Falta receber").parentElement).toHaveTextContent("R$ 4.340,00");
        expect(screen.getByText("Internet")).toBeInTheDocument();
        expect(screen.getByText("− R$ 189,90")).toBeInTheDocument();
        expect(screen.getByText("+ R$ 4.340,00")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Paguei Internet" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Recebi Retífica de cabeçote (3/3)" })).toBeInTheDocument();
    });

    it("should say when nothing is pending on the day", () => {
        renderizar({ dia: dia([], "2026-12-16"), referencia: "2026-12-16" });

        expect(screen.getByRole("heading", { name: "16 de dezembro" })).toBeInTheDocument();
        expect(screen.getByText("Nada pendente neste dia.")).toBeInTheDocument();
    });

    it("should show the loading dots, not an empty day, while the calendar loads", () => {
        renderizar({ estado: "carregando", dia: dia([]) });

        expect(screen.getAllByRole("status").length).toBeGreaterThan(0);
        expect(screen.queryByText("Nada pendente neste dia.")).not.toBeInTheDocument();
        expect(screen.queryByText("R$ 0,00")).not.toBeInTheDocument();
    });

    it("should say the calendar failed to load, not that the day is empty", () => {
        renderizar({ estado: "erro", dia: dia([]) });

        expect(screen.getByText("Não foi possível carregar")).toBeInTheDocument();
        expect(screen.queryByText("Nada pendente neste dia.")).not.toBeInTheDocument();
        expect(screen.queryByText("R$ 0,00")).not.toBeInTheDocument();
    });

    it("should tell to scroll when the day has more than 3 accounts", () => {
        renderizar({ dia: dia(Array.from({ length: 8 }, () => conta({}))) });

        expect(screen.getByText("8 contas neste dia · role para ver todas")).toBeInTheDocument();
    });

    it("should open the account, settle it and add a new entry on the day", async () => {
        const { onAbrir, onBaixar, onNovo } = renderizar();

        await userEvent.click(screen.getByRole("button", { name: /^Internet/ }));
        expect(onAbrir).toHaveBeenCalledWith(expect.objectContaining(internet));

        await userEvent.click(screen.getByRole("button", { name: "Recebi Retífica de cabeçote (3/3)" }));
        expect(onBaixar).toHaveBeenCalledWith(expect.objectContaining(retifica));

        await userEvent.click(screen.getByRole("button", { name: "Adicionar despesa" }));
        expect(onNovo).toHaveBeenCalledWith("despesa");
        await userEvent.click(screen.getByRole("button", { name: "Adicionar receita" }));
        expect(onNovo).toHaveBeenCalledWith("receita");
    });

    it("should switch tabs", async () => {
        const { onAba } = renderizar();

        await userEvent.click(screen.getByRole("tab", { name: "Todas as pendentes" }));

        expect(onAba).toHaveBeenCalledWith("pendentes");
    });
});

describe("PainelLateral › Todas as pendentes", () => {
    it("should show the filters, the page and the row with category, delay and full date", async () => {
        const lista = pendentes();
        renderizar({ aba: "pendentes", pendentes: lista });

        for (const nome of ["Todas pendentes", "Vencidas", "Próximas (7 dias)", "Futuras (+ de 7 dias)"]) {
            expect(screen.getByRole("button", { name: nome })).toBeInTheDocument();
        }
        expect(screen.getByRole("button", { name: "Todas pendentes" })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByText("Mostrando 1 a 5 de 8 itens")).toBeInTheDocument();
        const prazo = screen.getByText("Vencida · 1 dia de atraso");
        expect(prazo.closest("[title]")).toHaveAttribute("title", "Contas fixas · 14/12/2026");

        await userEvent.click(screen.getByRole("button", { name: "Vencidas" }));
        expect(lista.setFiltro).toHaveBeenCalledWith("vencidas");
        await userEvent.click(screen.getByRole("button", { name: "Próxima" }));
        expect(lista.proxima).toHaveBeenCalled();
    });

    it("should say when the filter has no results", () => {
        renderizar({ aba: "pendentes", pendentes: pendentes({ filtro: "futuras", contas: [], total: 0 }) });

        expect(screen.getByText("Nenhuma despesa pendente com esse filtro.")).toBeInTheDocument();
    });

    it("should show the loading dots while the list loads", () => {
        renderizar({ aba: "pendentes", pendentes: pendentes({ estado: "carregando", contas: [], total: 0 }) });

        expect(within(screen.getByRole("tabpanel")).getByRole("status")).toBeInTheDocument();
    });

    it("should try again when the list fails to load", async () => {
        const lista = pendentes({ estado: "erro", contas: [], total: 0 });
        renderizar({ aba: "pendentes", pendentes: lista });

        expect(screen.getByText("Não foi possível carregar")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));

        expect(lista.tentarDeNovo).toHaveBeenCalled();
    });
});
