import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import type { ItemLista, ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { agruparLista } from "@/lib/utils/listaLancamentos";
import ExpensePage from "./page";
import { useDespesa } from "./useDespesa";

vi.mock("./useDespesa");
vi.mock("@/lib/hooks/useTelaLarga", () => ({ useTelaLarga: () => false, useTelaMedida: () => true, useTelaTablet: () => false }));
vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ isAuthenticated: true, isLoading: false }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const hoje = "2026-12-15";
const vencida: ItemLista = {
    id: 1, data: "2026-11-30", descricao: "Fornecedor Bosch", categoria: "Peças",
    valor: 2870, status: "pendente", observacoes: "",
};
const paga: ItemLista = {
    id: 2, data: hoje, descricao: "Combustível", categoria: "Frota",
    valor: 420, status: "pago", observacoes: "",
};
const itens = [vencida, paga];
const zero = { quantidade: 0, valor: 0 };
const resumo: ResumoLancamentos = {
    periodo: { total: 61745.5, pago: 51875.5, pendente: 9870, quantidade: 23, media: 2684.59 },
    porCategoria: [
        { categoria: "Peças e insumos", valor: 23480, valorAnterior: 19900 },
        { categoria: "Frota", valor: 8900, valorAnterior: 7500 },
    ],
    seisMeses: [], comparacao: { pago: 51875.5, pagoAnterior: 50000 },
    contagem: { todos: 23, pago: 16, pendente: 7 },
    atrasadas: { quantidade: 2, valor: 4200, porMes: [{ mes: "2026-11", quantidade: 2 }] },
    encontradas: { quantidade: 23, valor: 61745.5 },
    blocos: { hoje: zero, proximas: zero, anteriores: zero },
};

function montar(parcial: Partial<ReturnType<typeof useDespesa>> = {}) {
    const dados: ReturnType<typeof useDespesa> = {
        hoje, larga: false, periodo: { de: "2026-12", ate: "2026-12" },
        hrefsTipos: { despesa: "/despesa?mes=12&ano=2026", receita: "/receita?mes=12&ano=2026" },
        adiantar: () => ({ onPointerEnter: () => {}, onFocus: () => {} }),
        ordem: "hoje", busca: "", filtroStatus: "todos", filtroCategoria: "todas", verAtrasadas: false,
        temFiltro: false, categorias: [], page: 1, pageSize: 10, totalPaginas: 2,
        itens, resumo, grupos: agruparLista(itens, {
            [paga.data]: { quantidade: 1, valor: paga.valor },
            [vencida.data]: { quantidade: 1, valor: vencida.valor },
        }, hoje, "hoje"), carregando: false, erro: false,
        setPeriodo: vi.fn(), setOrdem: vi.fn(), setBusca: vi.fn(), setFiltroStatus: vi.fn(),
        setFiltroCategoria: vi.fn(), setVerAtrasadas: vi.fn(), limparFiltros: vi.fn(), setPageSize: vi.fn(),
        irParaPagina: vi.fn(), verMais: vi.fn(), recarregar: vi.fn(), abrirNova: vi.fn(),
        dicas: { lista: [], erro: false, nomeDoMes: "dezembro", nomeDoMesAnterior: "novembro", lancar: vi.fn(), verCategoria: vi.fn() }, editar: vi.fn(),
        baixar: vi.fn().mockResolvedValue(true), excluir: vi.fn().mockResolvedValue(true),
        ...parcial,
    };
    vi.mocked(useDespesa).mockImplementation(function useDespesaDeTeste() {
        return { ...dados, larga: useTelaLarga() };
    });
    render(<ContextoBusca.Provider value={{ abrir: vi.fn() }}><ExpensePage /></ContextoBusca.Provider>);
    return { dados, user: userEvent.setup() };
}

it("should show Expenses as current and keep the period when switching to Income", () => {
    montar();

    expect(screen.getByRole("heading", { name: "Lançamentos" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Despesas", current: "page" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Receitas" })).toHaveAttribute("href", "/receita?mes=12&ano=2026");
});

it("should show the expense total, the breakdown and the category with the largest impact", () => {
    montar();
    const cartao = screen.getByRole("region", { name: "Saídas do mês" });

    for (const texto of ["R$ 61.745,50", "Pago R$ 51.875,50", "A pagar R$ 9.870,00"]) {
        expect(within(cartao).getByText(texto)).toBeVisible();
    }
    expect(cartao).toHaveTextContent("Maior impacto: Peças e insumos · R$ 23.480,00");
    expect(within(cartao).getByTitle("Peças e insumos")).toBeVisible();
});

it("should show status counts and allow filtering by paid expenses", async () => {
    const { dados, user } = montar();
    const filtros = within(screen.getByRole("group", { name: "Filtrar por status" }));

    for (const name of ["Todos 23", "Pendente 7", "Pago 16", "Cancelado"]) {
        expect(filtros.getByRole("button", { name })).toBeVisible();
    }
    await user.click(filtros.getByRole("button", { name: "Pago 16" }));
    expect(dados.setFiltroStatus).toHaveBeenCalledWith("pago");
});

it("should show only the overdue count in the notice and offer to filter by it", async () => {
    const { dados, user } = montar();
    const aviso = within(screen.getByRole("complementary", { name: "Despesas vencidas" }));

    expect(aviso.getByText("2 despesas vencidas", { exact: true })).toBeVisible();
    await user.click(aviso.getByRole("button", { name: "Ver" }));
    expect(dados.setVerAtrasadas).toHaveBeenCalledWith(true);
});

it("should show the overdue category and open payment confirmation from the circle", async () => {
    const { dados, user } = montar();
    const lista = within(screen.getByRole("region", { name: "Lista de despesas" }));

    expect(lista.getByText("Peças · vencida de nov")).toBeVisible();
    expect(lista.getByText("R$ 2.870,00")).toBeVisible();
    expect(lista.getByRole("img", { name: "Pago" })).toBeVisible();
    await user.click(lista.getByRole("button", { name: "Pagar Fornecedor Bosch" }));

    const folha = within(screen.getByRole("dialog", { name: "Marcar como paga?" }));
    expect(folha.getByRole("button", { name: "Paga em Hoje, 15/12" })).toBeVisible();
    expect(dados.baixar).not.toHaveBeenCalled();
    await user.click(folha.getByRole("button", { name: "Sim, paguei" }));
    expect(dados.baixar).toHaveBeenCalledExactlyOnceWith(vencida, hoje, expect.any(Function));
});

it("should offer payment, editing and deletion in the expense details", async () => {
    const { user } = montar();
    const lista = within(screen.getByRole("region", { name: "Lista de despesas" }));
    await user.click(lista.getByRole("button", { name: /^Fornecedor Bosch/ }));

    const folha = within(screen.getByRole("dialog", { name: "Fornecedor Bosch" }));
    expect(folha.getByText("Despesa")).toBeVisible();
    expect(folha.getByText("Vencida")).toBeVisible();
    expect(folha.getByRole("button", { name: "Paguei" })).toBeVisible();
    expect(folha.getByRole("button", { name: "Editar" })).toBeVisible();
    await user.click(folha.getByRole("button", { name: "Excluir" }));
    expect(screen.getByRole("dialog", { name: "Excluir despesa?" })).toBeVisible();
});

it("should request the next page from Ver mais", async () => {
    const { dados, user } = montar();

    await user.click(screen.getByRole("button", { name: "Ver mais" }));
    expect(dados.verMais).toHaveBeenCalledOnce();
});

it("should offer to clear filters when no expenses match", async () => {
    const { dados, user } = montar({ itens: [], grupos: [], temFiltro: true });

    expect(screen.getByText("Nenhum lançamento com esses filtros.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(dados.limparFiltros).toHaveBeenCalledOnce();
});

it("should open and close the tips of the month", async () => {
    const { user } = montar({
        dicas: {
            lista: [{ tipo: "maior", descricao: "Contrato", valor: 1500, data: "2026-12-03" }],
            erro: false, nomeDoMes: "dezembro", nomeDoMesAnterior: "novembro", lancar: vi.fn(), verCategoria: vi.fn(),
        },
    });

    await user.click(screen.getByRole("button", { name: "Dicas · 1" }));
    const folha = within(screen.getByRole("dialog", { name: "Dicas do mês atual (dezembro)" }));
    expect(folha.getByText(/Seu maior gasto do mês foi/)).toBeVisible();

    await user.click(folha.getByRole("button", { name: "Fechar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});
