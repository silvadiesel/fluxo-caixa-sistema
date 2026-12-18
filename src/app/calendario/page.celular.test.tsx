import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import type { CalendarioResposta, ContaCalendario } from "@/lib/types/calendario.types";
import { definirTelaLarga } from "../../../vitest.setup";
import { calendarioFalso, hojeDeTeste as hoje, type Calendario } from "./calendarioDeTeste";
import { contaNaTela } from "./calendarioUtils";
import CalendarioPage from "./page";
import { useCalendario } from "./useCalendario";

const lancamento = vi.hoisted(() => ({ abrirNovo: vi.fn(), abrirEdicao: vi.fn(), versao: 0 }));
const lista = vi.hoisted(() => ({
    atual: null as unknown as ReturnType<typeof import("./useAtrasadas").useAtrasadas>,
}));

vi.mock("./useCalendario");
vi.mock("./useAtrasadas", () => ({ useAtrasadas: () => lista.atual }));
vi.mock("@/lib/hooks/useLancamento", () => ({ useLancamento: () => lancamento }));
vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1 }, isAuthenticated: true, isLoading: false }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

let proximoId = 1;
function conta(dados: Partial<ContaCalendario>): ContaCalendario {
    return {
        id: proximoId++, tipo: "despesa", descricao: "Conta", categoria: "Geral", valor: 100,
        data: hoje, status: "pendente", observacoes: "", ...dados,
    };
}

const aluguel = conta({ descricao: "Aluguel do galpão", categoria: "Contas fixas", valor: 4200 });
const retifica = conta({ tipo: "receita", descricao: "Retífica", categoria: "Serviços", valor: 4340 });
const internet = conta({ descricao: "Internet", categoria: "Contas", valor: 189.9, data: "2026-12-10" });
const garantia = conta({ tipo: "receita", descricao: "Garantia", categoria: "Serviços", valor: 300, data: "2026-11-20" });
const contas = [
    aluguel, retifica, internet,
    conta({ descricao: "Fornecedor Bosch", valor: 2900, data: "2026-12-17" }),
    conta({ tipo: "receita", descricao: "Frota Transvale", valor: 125000, data: "2026-12-20" }),
    conta({ descricao: "De novembro", valor: 500, data: "2026-11-29" }),
];

const totalZero = { valor: 0, quantidade: 0 };
const dados: CalendarioResposta = {
    contas,
    atrasadas: { valor: 489.9, quantidade: 2 },
    totais: { vencidas: totalZero, proximas7Dias: totalZero, despesasDoMes: totalZero, aReceberNoMes: { ...totalZero, atrasadas: 0 } },
};

function montar(parcial: Partial<Calendario> & { contas?: ContaCalendario[] } = {}) {
    const tela = calendarioFalso({ dados, contas, ...parcial });
    vi.mocked(useCalendario).mockReturnValue(tela);
    const abrirBusca = vi.fn();
    render(<ContextoBusca.Provider value={{ abrir: abrirBusca }}><CalendarioPage /></ContextoBusca.Provider>);
    return { tela, abrirBusca };
}

const dia = (nome: RegExp) => screen.getByRole("button", { name: nome });

beforeEach(() => {
    vi.clearAllMocks();
    definirTelaLarga(false);
    lista.atual = { contas: [garantia, internet], estado: "pronto", temMais: false, verMais: vi.fn(), tentarDeNovo: vi.fn() };
});

describe("CalendarioPage on the phone (Agenda)", () => {
    it("should show the title, search and the month with arrows, without the desktop views", async () => {
        const { tela, abrirBusca } = montar();

        expect(screen.getByRole("heading", { level: 1, name: "Agenda" })).toBeInTheDocument();
        expect(screen.getByText("Dezembro 2026")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Semana" })).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "Buscar em tudo" }));
        expect(abrirBusca).toHaveBeenCalled();
        await userEvent.click(screen.getByRole("button", { name: "Mês anterior" }));
        expect(tela.mover).toHaveBeenCalledWith(-1);
        await userEvent.click(screen.getByRole("button", { name: "Próximo mês" }));
        expect(tela.mover).toHaveBeenCalledWith(1);
    });

    it("should total the shown month without cents and show the overdue block", () => {
        montar();

        const blocos = within(screen.getByRole("region", { name: "Totais" }));
        expect(blocos.getByText("Falta pagar").parentElement).toHaveTextContent("Falta pagar R$ 7.290");
        expect(blocos.getByText("Falta receber").parentElement).toHaveTextContent("Falta receber R$ 129.340");
        expect(blocos.getByRole("button", { name: /Em atraso · 2/ })).toHaveTextContent("R$ 490");
    });

    it("should hide the overdue block when nothing is late", () => {
        montar({ dados: { ...dados, atrasadas: totalZero } });

        expect(screen.queryByText(/Em atraso/)).not.toBeInTheDocument();
    });

    it("should abbreviate the values inside the days and show the legend", () => {
        montar();

        expect(dia(/^17 de dezembro/)).toHaveTextContent("2,9 mil");
        expect(dia(/^20 de dezembro/)).toHaveTextContent("125 mil");
        expect(dia(/^29 de novembro/)).toHaveTextContent("500");
        const legenda = within(screen.getByRole("list", { name: "Legenda" }));
        for (const texto of ["A pagar", "A receber", "Vencida", "Atrasada"]) {
            expect(legenda.getByText(texto)).toBeInTheDocument();
        }
    });

    it("should open the day sheet with the totals and the accounts", async () => {
        const { tela } = montar();

        await userEvent.click(dia(/^15 de dezembro/));
        const folha = within(screen.getByRole("dialog", { name: "Ter, 15/12 · hoje" }));
        expect(folha.getByText("2 contas")).toBeInTheDocument();
        expect(folha.getByText("Falta pagar").parentElement).toHaveTextContent("R$ 4.200,00");
        expect(folha.getByText("Falta receber").parentElement).toHaveTextContent("R$ 4.340,00");
        expect(folha.getByText("Retífica")).toBeInTheDocument();
        expect(folha.getByRole("button", { name: "+ Lançar neste dia" })).toBeInTheDocument();

        await userEvent.click(folha.getByRole("button", { name: "Pagar Aluguel do galpão" }));
        expect(tela.pedirBaixa).toHaveBeenCalledWith(expect.objectContaining(aluguel));
    });

    it("should list the paid accounts faded after the pending ones, without settling them", async () => {
        const oleo = conta({ descricao: "Óleo do motor", valor: 350, status: "pago" });
        montar({ contas: [...contas, oleo] });

        await userEvent.click(dia(/^15 de dezembro/));
        const folha = within(screen.getByRole("dialog", { name: "Ter, 15/12 · hoje" }));
        expect(folha.getByText("Falta pagar").parentElement).toHaveTextContent("R$ 4.200,00");
        const linhas = folha.getAllByRole("listitem");
        expect(linhas.at(-1)).toHaveTextContent("Óleo do motor");
        expect(linhas.at(-1)).toHaveTextContent("Geral · paga");
        expect(folha.queryByRole("button", { name: "Pagar Óleo do motor" })).not.toBeInTheDocument();
    });

    it("should show a paid account read-only", async () => {
        const oleo = conta({ descricao: "Óleo do motor", valor: 350, status: "pago" });
        const { tela } = montar({ contaAberta: contaNaTela(oleo, hoje) });

        const folha = within(screen.getByRole("dialog", { name: "Óleo do motor" }));
        expect(folha.getByText("Paga")).toBeInTheDocument();
        expect(folha.getByText("Data")).toBeInTheDocument();
        expect(folha.queryByText("Vencimento")).not.toBeInTheDocument();
        for (const nome of ["Editar", "Excluir", "Paguei"]) {
            expect(folha.queryByRole("button", { name: nome })).not.toBeInTheDocument();
        }
        await userEvent.click(folha.getByRole("button", { name: "Fechar" }));
        expect(tela.abrirConta).toHaveBeenCalledWith(null);
    });

    it("should open an account from the day sheet", async () => {
        const { tela } = montar();

        await userEvent.click(dia(/^15 de dezembro/));
        await userEvent.click(within(screen.getByRole("dialog")).getByText("Aluguel do galpão"));
        expect(tela.abrirConta).toHaveBeenCalledWith(expect.objectContaining(aluguel));
    });

    it("should say when the day has no account", async () => {
        montar();

        await userEvent.click(dia(/^16 de dezembro/));
        const folha = within(screen.getByRole("dialog", { name: "Qua, 16/12" }));
        expect(folha.getByText("Nenhuma conta a pagar ou a receber neste dia.")).toBeInTheDocument();
    });

    it("should launch a new entry on the chosen day", async () => {
        montar();

        await userEvent.click(dia(/^17 de dezembro/));
        await userEvent.click(screen.getByRole("button", { name: "+ Lançar neste dia" }));
        await userEvent.click(screen.getByRole("button", { name: /Nova despesa/ }));
        expect(lancamento.abrirNovo).toHaveBeenCalledWith("despesa", "2026-12-17");
    });

    it("should list the overdue accounts and settle one", async () => {
        const { tela } = montar();

        await userEvent.click(screen.getByRole("button", { name: /Em atraso · 2/ }));
        const folha = within(screen.getByRole("dialog", { name: "Em atraso" }));
        expect(folha.getByText("Garantia")).toBeInTheDocument();
        expect(folha.getByRole("button", { name: "Recebi Garantia" })).toBeInTheDocument();
        await userEvent.click(folha.getByRole("button", { name: "Paguei Internet" }));
        expect(tela.pedirBaixa).toHaveBeenCalledWith(internet);
    });

    it("should show the account details with edit, delete and settle", async () => {
        const { tela } = montar({ contaAberta: contaNaTela(aluguel, hoje) });

        const folha = within(screen.getByRole("dialog", { name: "Aluguel do galpão" }));
        expect(folha.getByText("R$ 4.200,00")).toBeInTheDocument();
        expect(folha.getByText("Contas fixas")).toBeInTheDocument();
        await userEvent.click(folha.getByRole("button", { name: "Editar" }));
        expect(tela.editar).toHaveBeenCalledWith(expect.objectContaining(aluguel));
        await userEvent.click(folha.getByRole("button", { name: "Excluir" }));
        expect(tela.pedirExclusao).toHaveBeenCalledWith(expect.objectContaining(aluguel));
        await userEvent.click(folha.getByRole("button", { name: "Paguei" }));
        expect(tela.pedirBaixa).toHaveBeenCalledWith(expect.objectContaining(aluguel));
    });

    it("should confirm the settlement in a sheet", async () => {
        const { tela } = montar({ paraBaixar: aluguel });

        await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Sim, paguei" }));
        expect(tela.baixar).toHaveBeenCalledWith(hoje);
    });

    it("should confirm the deletion in a sheet", async () => {
        const { tela } = montar({ paraExcluir: aluguel, excluir: vi.fn(async () => true) });

        const folha = within(screen.getByRole("dialog", { name: "Excluir despesa?" }));
        await userEvent.click(folha.getByRole("button", { name: "Excluir" }));
        expect(tela.excluir).toHaveBeenCalled();
    });

    it("should show the loading dots", async () => {
        montar({ estado: "carregando", dados: null });
        expect(screen.getAllByRole("status").length).toBeGreaterThan(0);
    });

    it.each([
        ["carregando", "Carregando"],
        ["erro", "—"],
    ] as const)("should not show the previous month's totals when the month is %s", (estado, texto) => {
        montar({ estado });

        const blocos = within(screen.getByRole("region", { name: "Totais" }));
        expect(blocos.getByText("Falta pagar").parentElement).toHaveTextContent(`Falta pagar ${texto}`);
        expect(blocos.getByText("Falta pagar").parentElement).not.toHaveTextContent("R$");
    });

    it("should try again after an error", async () => {
        const { tela } = montar({ estado: "erro", dados: null });

        expect(screen.getByText("Não foi possível carregar")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
        expect(tela.tentarDeNovo).toHaveBeenCalled();
    });
});
