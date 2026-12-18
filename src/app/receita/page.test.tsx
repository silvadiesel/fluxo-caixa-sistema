import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import IncomePage from "./page";
import { useReceita } from "./useReceita";
import { agruparLista } from "@/lib/utils/listaLancamentos";

vi.mock("./useReceita");
vi.mock("@/lib/hooks/useTelaLarga", () => ({ useTelaLarga: vi.fn(() => true), useTelaMedida: () => true }));
vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ isAuthenticated: true, isLoading: false }),
}));
vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: vi.fn() }),
}));

const hoje = "2026-12-15";
const itens = ["2026-12-15", "2026-12-20", "2026-12-10"].map((data, index) => ({
    id: index + 1, data, descricao: `Revisão ${index + 1}`, categoria: "Serviços",
    valor: 100, status: "pendente" as const, observacoes: "",
}));
const zero = { quantidade: 0, valor: 0 };
const resumo: ResumoLancamentos = {
    periodo: { total: 84320, pago: 71920, pendente: 12400, quantidade: 23, media: 3666.09 },
    porCategoria: [{ categoria: "Serviços", valor: 52280, valorAnterior: 0 }, { categoria: "Venda de peças", valor: 26140, valorAnterior: 0 }],
    comparacao: { pago: 71920, pagoAnterior: 62880 },
    seisMeses: [{ mes: "2026-11", pago: 62880 }, { mes: "2026-12", pago: 71920 }],
    contagem: { todos: 23, pago: 18, pendente: 5 },
    atrasadas: { quantidade: 3, valor: 5600, porMes: [{ mes: "2026-10", quantidade: 1 }, { mes: "2026-12", quantidade: 2 }] },
    encontradas: { quantidade: 12, valor: 18400 },
    blocos: {
        hoje: { quantidade: 5, valor: 10200 },
        proximas: { quantidade: 3, valor: 5900 },
        anteriores: { quantidade: 4, valor: 2300 },
    },
};
const dias = {
    "2026-12-15": { quantidade: 2, valor: 3750 },
    "2026-12-20": { quantidade: 1, valor: 100 },
    "2026-12-10": { quantidade: 1, valor: 100 },
};

function dadosDaTela(parcial: Partial<ReturnType<typeof useReceita>> = {}): ReturnType<typeof useReceita> {
    return {
        hoje, larga: true, periodo: { de: "2026-12", ate: "2026-12" },
        hrefsTipos: { despesa: "/despesa?mes=12&ano=2026", receita: "/receita?mes=12&ano=2026" },
        adiantar: () => ({ onPointerEnter: () => {}, onFocus: () => {} }),
        ordem: "hoje", busca: "", filtroStatus: "todos", filtroCategoria: "todas",
        verAtrasadas: false, temFiltro: false, categorias: [], page: 1, pageSize: 10, totalPaginas: 2,
        itens, resumo, grupos: agruparLista(itens, dias, hoje, "hoje"), carregando: false, erro: false,
        setPeriodo: vi.fn(), setOrdem: vi.fn(), setBusca: vi.fn(), setFiltroStatus: vi.fn(),
        setFiltroCategoria: vi.fn(), setVerAtrasadas: vi.fn(), limparFiltros: vi.fn(),
        setPageSize: vi.fn(), irParaPagina: vi.fn(), verMais: vi.fn(), recarregar: vi.fn(),
        abrirNova: vi.fn(),
        dicas: { lista: [], erro: false, nomeDoMes: "dezembro", nomeDoMesAnterior: "novembro", lancar: vi.fn(), verCategoria: vi.fn() }, editar: vi.fn(), baixar: vi.fn(), excluir: vi.fn(),
        ...parcial,
    };
}

function montarTela(parcial?: Partial<ReturnType<typeof useReceita>>) {
    const dados = dadosDaTela(parcial);
    vi.mocked(useTelaLarga).mockReturnValue(dados.larga);
    vi.mocked(useReceita).mockImplementation(function useReceitaDeTeste() {
        return { ...dados, larga: useTelaLarga() };
    });
    render(<ContextoBusca.Provider value={{ abrir: vi.fn() }}><IncomePage /></ContextoBusca.Provider>);
    return dados;
}

beforeEach(() => vi.clearAllMocks());

describe("IncomePage", () => {
    it("should show the selected month, the total, the categories in order and the comparison", () => {
        montarTela();

        expect(screen.getByRole("heading", { name: "Receitas" })).toBeVisible();
        expect(screen.getByRole("button", { name: "Dezembro 2026" })).toBeVisible();
        expect(screen.getByText("Receitas do mês")).toBeVisible();
        expect(screen.getByText((_, elemento) => elemento?.textContent === "R$ 84.320,00")).toBeVisible();
        const categorias = screen.getByRole("region", { name: "Receitas por categoria" });
        expect(within(categorias).getAllByRole("button").map((botao) => botao.textContent))
            .toEqual([expect.stringContaining("Serviços"), expect.stringContaining("Venda de peças")]);
        expect(screen.getByText("Comparação com o mês anterior")).toBeVisible();
        expect(screen.getByText("+ R$ 9.040,00")).toBeVisible();
        expect(screen.getByText("▲ 14%")).toBeVisible();
    });

    it("should show counts for every status except canceled", () => {
        montarTela();

        for (const name of ["Todos 23", "Recebido 18", "Pendente 5", "Cancelado"]) {
            expect(screen.getByRole("button", { name })).toBeVisible();
        }
    });

    it("should filter the list when a category in the summary is selected", async () => {
        const dados = montarTela();
        await userEvent.click(screen.getByRole("button", { name: /Venda de peças/ }));
        expect(dados.setFiltroCategoria).toHaveBeenCalledWith("Venda de peças");
    });

    it("should show the overdue breakdown and offer to filter by overdue receipts", async () => {
        const dados = montarTela();
        expect(screen.getByText("3 receitas atrasadas · 1 em outubro, 2 em dezembro")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Ver atrasadas" }));
        expect(dados.setVerAtrasadas).toHaveBeenCalledWith(true);
    });

    it("should show a removable overdue filter while it is active", async () => {
        const dados = montarTela({ verAtrasadas: true });
        await userEvent.click(screen.getByRole("button", { name: "Atrasadas ✕" }));
        expect(dados.setVerAtrasadas).toHaveBeenCalledWith(false);
    });

    it("should show the counts and subtotals for today, upcoming and past, and the full subtotal of a split day", () => {
        montarTela();

        const blocos = [
            { nome: "Hoje", quantidade: 5, valor: "10.200,00" },
            { nome: "Próximas", quantidade: 3, valor: "5.900,00" },
            { nome: "Anteriores", quantidade: 4, valor: "2.300,00" },
        ];
        for (const { nome, quantidade, valor } of blocos) {
            const bloco = screen.getByRole("region", { name: nome });
            expect(within(bloco).getByText(`${quantidade} receitas`)).toBeVisible();
            expect(within(bloco).getByText(`R$ ${valor}`)).toBeVisible();
        }
        expect(screen.getByText("15 dez · 2 receitas")).toBeVisible();
        expect(screen.getByText("R$ 3.750,00")).toBeVisible();
    });

    it("should show the filtered total and offer pagination", async () => {
        const dados = montarTela();
        expect(screen.getByText("12 receitas encontradas · R$ 18.400,00")).toBeVisible();
        expect(screen.getByText("Página 1 de 2")).toBeVisible();
        expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
        await userEvent.click(screen.getByRole("button", { name: "Próxima" }));
        expect(dados.irParaPagina).toHaveBeenCalledWith(2);
    });

    it("should open the tips of the current month from the header", async () => {
        montarTela({
            dicas: {
                lista: [{ tipo: "maior", descricao: "Retífica de motor", valor: 11300, data: "2026-12-03" }],
                erro: false, nomeDoMes: "dezembro", nomeDoMesAnterior: "novembro", lancar: vi.fn(), verCategoria: vi.fn(),
            },
        });
        await userEvent.click(screen.getByRole("button", { name: "Dicas, 1" }));
        expect(screen.getByRole("heading", { name: "Dicas do mês atual (dezembro)" })).toBeVisible();
        expect(screen.getByText(/Sua maior receita do mês foi/)).toBeVisible();
    });

    it("should open the new receipt form from the header", async () => {
        const dados = montarTela();
        await userEvent.click(screen.getByRole("button", { name: "+ Nova receita" }));
        expect(dados.abrirNova).toHaveBeenCalledOnce();
    });

    it("should offer to create a receipt in an empty period", async () => {
        const dados = montarTela({
            itens: [], grupos: [], resumo: {
                ...resumo, encontradas: zero, porCategoria: [],
                periodo: { total: 0, pago: 0, pendente: 0, quantidade: 0, media: 0 },
            },
        });
        expect(screen.getByText("Nenhuma receita neste período.")).toBeVisible();
        await userEvent.click(within(screen.getByRole("region", { name: "Lista de receitas" }))
            .getByRole("button", { name: "+ Nova receita" }));
        expect(dados.abrirNova).toHaveBeenCalledOnce();
    });

    it("should offer to clear the filters when the list has no matches", async () => {
        const dados = montarTela({ itens: [], grupos: [], temFiltro: true, resumo: { ...resumo, encontradas: zero } });
        expect(screen.getByText("Nenhuma receita com esses filtros.")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
        expect(dados.limparFiltros).toHaveBeenCalledOnce();
    });

    it("should show skeletons in all three cards and in the list while loading", () => {
        montarTela({ carregando: true, resumo: null, itens: [], grupos: [] });

        for (const name of ["Receitas do mês", "Receitas por categoria", "Comparação com o mês anterior"]) {
            const bloco = screen.getByRole("region", { name });
            expect(within(bloco).getByRole("status")).toHaveTextContent("Carregando");
        }
        const lista = screen.getByRole("region", { name: "Lista de receitas" });
        expect(within(lista).getByRole("status")).toHaveTextContent("Carregando");
    });

    it("should update the desktop labels for multiple months", () => {
        montarTela({ periodo: { de: "2026-10", ate: "2026-12" } });

        expect(screen.getByRole("button", { name: "Out – Dez 2026" })).toBeVisible();
        expect(screen.getByText("Receitas do período")).toBeVisible();
        expect(screen.getByText("Comparação com o período anterior")).toBeVisible();
        expect(screen.getByText("Revisão 1")).toBeVisible();
    });

    it("should confirm the selected receipt and keep editing and confirmed deletion working", async () => {
        const dados = montarTela({ baixar: vi.fn().mockResolvedValue(true), excluir: vi.fn().mockResolvedValue(true) });
        const user = userEvent.setup();
        const bloco = screen.getByRole("region", { name: "Hoje" });

        await user.click(within(bloco).getByRole("button", { name: "Recebi" }));
        const confirmacao = screen.getByRole("dialog", { name: "Marcar como recebida?" });
        expect(dados.baixar).not.toHaveBeenCalled();
        await user.click(within(confirmacao).getByRole("button", { name: "Sim, recebi" }));
        expect(dados.baixar).toHaveBeenCalledWith(itens[0], hoje, expect.any(Function));
        expect(screen.queryByRole("dialog", { name: "Marcar como recebida?" })).not.toBeInTheDocument();

        await user.click(within(bloco).getByRole("button", { name: "Editar" }));
        expect(dados.editar).toHaveBeenCalledWith(itens[0]);

        await user.click(within(bloco).getByRole("button", { name: "Excluir" }));
        const modal = screen.getByRole("dialog", { name: "Excluir receita?" });
        expect(dados.excluir).not.toHaveBeenCalled();
        await user.click(within(modal).getByRole("button", { name: "Excluir" }));
        expect(dados.excluir).toHaveBeenCalledExactlyOnceWith(itens[0], expect.any(Function));
        expect(screen.queryByRole("dialog", { name: "Excluir receita?" })).not.toBeInTheDocument();
    });
});
