import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import type { ItemLista, ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import IncomePage from "./page";
import { useReceita } from "./useReceita";
import { agruparLista } from "@/lib/utils/listaLancamentos";

vi.mock("./useReceita");
vi.mock("@/lib/hooks/useTelaLarga", () => ({ useTelaLarga: () => false, useTelaMedida: () => true, useTelaTablet: () => false }));
vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ isAuthenticated: true, isLoading: false }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const hoje = "2026-12-15";
const receita: ItemLista = {
    id: 1, observacoes: "", data: hoje, descricao: "Revisão de motor",
    categoria: "Serviços", valor: 4800, status: "pendente",
};
const atrasada: ItemLista = {
    ...receita, id: 2, data: "2026-10-15", descricao: "Venda de turbina", categoria: "Peças",
    observacoes: "Cliente pediu que o comprovante seja enviado junto com a nota fiscal.",
};
const zero = { quantidade: 0, valor: 0 };
const resumo: ResumoLancamentos = {
    periodo: { total: 84320, pago: 71920, pendente: 12400, quantidade: 23, media: 3666.09 },
    porCategoria: [], seisMeses: [], comparacao: { pago: 71920, pagoAnterior: 62880 },
    contagem: { todos: 23, pago: 18, pendente: 5 },
    atrasadas: { quantidade: 3, valor: 5600, porMes: [{ mes: "2026-10", quantidade: 1 }, { mes: "2026-12", quantidade: 2 }] },
    encontradas: { quantidade: 3, valor: 14400 },
    blocos: { hoje: { quantidade: 2, valor: 9600 }, proximas: zero, anteriores: { quantidade: 1, valor: 4800 } },
};

function montar(parcial: Partial<ReturnType<typeof useReceita>> = {}) {
    const itens = [receita, atrasada];
    const dados: ReturnType<typeof useReceita> = {
        hoje, larga: false, periodo: { de: "2026-12", ate: "2026-12" },
        hrefsTipos: { despesa: "/despesa?mes=12&ano=2026", receita: "/receita?mes=12&ano=2026" },
        adiantar: () => ({ onPointerEnter: () => {}, onFocus: () => {} }),
        ordem: "hoje", busca: "", filtroStatus: "todos", filtroCategoria: "todas", verAtrasadas: false,
        temFiltro: false, categorias: [
            { id: 1, nome: "Serviços", natureza: "receita", ativo: true, usuarioId: 1, dreGrupo: "RECEITA_BRUTA" },
            { id: 2, nome: "Peças", natureza: "receita", ativo: true, usuarioId: 1, dreGrupo: "RECEITA_BRUTA" },
        ],
        page: 1, pageSize: 10, totalPaginas: 2, itens, resumo,
        grupos: agruparLista(itens, { [hoje]: resumo.blocos.hoje, [atrasada.data]: resumo.blocos.anteriores }, hoje, "hoje"),
        carregando: false, erro: false, setPeriodo: vi.fn(), setOrdem: vi.fn(), setBusca: vi.fn(), setFiltroStatus: vi.fn(),
        setFiltroCategoria: vi.fn(), setVerAtrasadas: vi.fn(), limparFiltros: vi.fn(), setPageSize: vi.fn(),
        irParaPagina: vi.fn(), verMais: vi.fn(), recarregar: vi.fn(), abrirNova: vi.fn(),
        dicas: { lista: [], erro: false, nomeDoMes: "dezembro", nomeDoMesAnterior: "novembro", lancar: vi.fn(), verCategoria: vi.fn() }, editar: vi.fn(),
        baixar: vi.fn().mockResolvedValue(true), excluir: vi.fn(), ...parcial,
    };
    const abrir = vi.fn();
    vi.mocked(useReceita).mockImplementation(function useReceitaDeTeste() {
        return { ...dados, larga: useTelaLarga() };
    });
    const pagina = () => <ContextoBusca.Provider value={{ abrir }}><IncomePage /></ContextoBusca.Provider>;
    const { rerender } = render(pagina());
    return { dados, abrir, user: userEvent.setup(), atualizar: () => rerender(pagina()) };
}

it("should show the mobile header, current tab, period and global search", async () => {
    const { abrir, user, dados } = montar();

    expect(screen.getByRole("heading", { name: "Lançamentos" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Receitas", current: "page" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Despesas" })).toHaveAttribute("href", "/despesa?mes=12&ano=2026");
    expect(screen.getByRole("button", { name: "Dicas" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Buscar em tudo" }));
    expect(abrir).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("button", { name: "Dezembro 2026" }));
    const periodo = within(screen.getByRole("dialog", { name: "Período" }));
    await user.click(periodo.getByRole("button", { name: "Ano inteiro" }));
    await user.click(periodo.getByRole("button", { name: "Aplicar" }));
    expect(dados.setPeriodo).toHaveBeenCalledWith({ de: "2026-01", ate: "2026-12" });
});

it("should show the entry total, its breakdown and the status counts", async () => {
    const { dados, user } = montar();
    const total = within(screen.getByRole("region", { name: "Entradas do mês" }));

    expect(total.getByText("R$ 84.320,00")).toBeVisible();
    expect(total.getByText("Recebido R$ 71.920,00")).toBeVisible();
    expect(total.getByText("A receber R$ 12.400,00")).toBeVisible();
    for (const name of ["Todos 23", "Pendente 5", "Recebido 18", "Cancelado"]) {
        expect(screen.getByRole("button", { name })).toBeVisible();
    }
    await user.click(screen.getByRole("button", { name: "Pendente 5" }));
    expect(dados.setFiltroStatus).toHaveBeenCalledWith("pendente");
});

it("should show only the overdue count before the daily list and offer to filter by it", async () => {
    const { dados, user } = montar();
    const aviso = screen.getByText("3 receitas atrasadas");
    const lista = screen.getByRole("region", { name: "Lista de receitas" });
    expect(aviso).toBeVisible();
    expect(aviso.compareDocumentPosition(lista) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(lista).getByRole("heading", { name: "Hoje, 15/12" })).toBeVisible();
    expect(within(lista).getByText("2 lançamentos")).toBeVisible();
    expect(within(lista).getByText("Peças · atrasada de out")).toBeVisible();
    expect(within(lista).getByText(atrasada.observacoes!)).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Ver" }));
    expect(dados.setVerAtrasadas).toHaveBeenCalledWith(true);
});

it("should open the confirmation from the status circle and save the selected date", async () => {
    const { dados, user } = montar();
    await user.click(screen.getByRole("button", { name: "Receber Revisão de motor" }));
    const dialogo = () => within(screen.getByRole("dialog", { name: "Marcar como recebida?" }));
    await user.click(dialogo().getByRole("button", { name: "Recebida em Hoje, 15/12" }));
    const calendario = within(screen.getByRole("dialog", { name: "Recebida em" }));
    await user.click(calendario.getByRole("button", { name: /12 de dezembro de 2026/i }));
    expect(dialogo().getByRole("button", { name: "Recebida em 12/12/2026" })).toBeVisible();

    await user.click(dialogo().getByRole("button", { name: "Sim, recebi" }));
    expect(dados.baixar).toHaveBeenCalledWith(receita, "2026-12-12", expect.any(Function));
    expect(screen.queryByRole("dialog", { name: "Marcar como recebida?" })).not.toBeInTheDocument();
});

it("should send one request on double click and allow a retry after failure", async () => {
    const resultado = Promise.withResolvers<boolean>();
    const baixar = vi.fn().mockReturnValueOnce(resultado.promise).mockResolvedValueOnce(true);
    const { user } = montar({ baixar });
    await user.click(screen.getByRole("button", { name: "Receber Revisão de motor" }));
    const confirmar = screen.getByRole("button", { name: "Sim, recebi" });

    await user.dblClick(confirmar);
    expect(baixar).toHaveBeenCalledExactlyOnceWith(receita, hoje, expect.any(Function));
    expect(confirmar).toBeDisabled();
    await act(() => resultado.resolve(false));
    expect(confirmar).toBeEnabled();

    await user.click(confirmar);
    expect(baixar).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("dialog", { name: "Marcar como recebida?" })).not.toBeInTheDocument();
});

it("should show the full receipt details and offer editing", async () => {
    const { dados, user } = montar();
    await user.click(screen.getByRole("button", { name: /^Venda de turbina/ }));
    const conta = within(screen.getByRole("dialog", { name: "Venda de turbina" }));
    for (const texto of ["Receita", "Peças", "15/10/2026", "Atrasada", "R$ 4.800,00", atrasada.observacoes!]) {
        expect(conta.getByText(texto)).toBeVisible();
    }
    await user.click(conta.getByRole("button", { name: "Recebi" }));
    expect(screen.getByRole("dialog", { name: "Marcar como recebida?" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    await user.click(screen.getByRole("button", { name: /^Venda de turbina/ }));
    await user.click(within(screen.getByRole("dialog", { name: "Venda de turbina" })).getByRole("button", { name: "Editar" }));
    expect(dados.editar).toHaveBeenCalledWith(atrasada);
    expect(screen.queryByRole("dialog", { name: "Venda de turbina" })).not.toBeInTheDocument();
});

it("should confirm mobile deletion from the receipt details and allow a retry", async () => {
    const resultado = Promise.withResolvers<boolean>();
    const excluir = vi.fn().mockReturnValueOnce(resultado.promise).mockResolvedValueOnce(true);
    const { user } = montar({ excluir });
    await user.click(screen.getByRole("button", { name: /^Revisão de motor/ }));
    const conta = within(screen.getByRole("dialog", { name: "Revisão de motor" }));
    await user.click(conta.getByRole("button", { name: "Excluir" }));

    const folha = within(screen.getByRole("dialog", { name: "Excluir receita?" }));
    const confirmar = folha.getByRole("button", { name: "Excluir" });
    expect(folha.getByText("Revisão de motor")).toBeVisible();
    expect(excluir).not.toHaveBeenCalled();

    await user.dblClick(confirmar);
    expect(excluir).toHaveBeenCalledExactlyOnceWith(receita, expect.any(Function));
    expect(confirmar).toBeDisabled();
    await act(() => resultado.resolve(false));
    expect(confirmar).toBeEnabled();

    await user.click(confirmar);
    expect(excluir).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("dialog", { name: "Excluir receita?" })).not.toBeInTheDocument();
});

it("should request the next page and keep the current list visible while it loads", async () => {
    const { dados, user, atualizar } = montar();
    await user.click(screen.getByRole("button", { name: "Ver mais" }));
    expect(dados.verMais).toHaveBeenCalledOnce();

    dados.carregando = true;
    dados.page = 2;
    atualizar();
    expect(screen.getByText("Revisão de motor")).toBeVisible();
    const lista = screen.getByRole("region", { name: "Lista de receitas" });
    expect(within(lista).getByRole("status")).toHaveTextContent("Carregando");

    const outraReceita = { ...receita, id: 3, descricao: "Troca de filtro" };
    dados.itens = [...dados.itens, outraReceita];
    dados.grupos = agruparLista(dados.itens, { [hoje]: resumo.blocos.hoje, [atrasada.data]: resumo.blocos.anteriores }, hoje, "hoje");
    dados.carregando = false;
    atualizar();
    expect(screen.getByText("Revisão de motor")).toBeVisible();
    expect(screen.getByText("Troca de filtro")).toBeVisible();
    expect(screen.getAllByRole("heading", { name: "Hoje, 15/12" })).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Ver mais" })).not.toBeInTheDocument();
});

it("should offer to clear the filters when the list is empty", async () => {
    const { dados, user } = montar({ itens: [], grupos: [], temFiltro: true });
    expect(screen.getByText("Nenhum lançamento com esses filtros.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(dados.limparFiltros).toHaveBeenCalledOnce();
});

it("should search for categories and apply draft filters only on confirmation", async () => {
    const { dados, user } = montar();
    await user.click(screen.getByRole("button", { name: "Filtrar e ordenar" }));
    const filtros = within(screen.getByRole("dialog", { name: "Filtrar e ordenar" }));
    expect(filtros.getByText("Ordem")).toBeVisible();
    expect(filtros.getByText("Categoria")).toBeVisible();
    await user.click(filtros.getByRole("button", { name: "Mais novas" }));
    await user.type(filtros.getByRole("searchbox", { name: "Buscar categoria" }), "pecas");
    expect(filtros.queryByRole("button", { name: "Serviços" })).not.toBeInTheDocument();
    await user.click(filtros.getByRole("button", { name: "Peças" }));
    expect(dados.setOrdem).not.toHaveBeenCalled();
    expect(dados.setFiltroCategoria).not.toHaveBeenCalled();
    await user.click(filtros.getByRole("button", { name: "Ver lançamentos" }));
    expect(dados.setOrdem).toHaveBeenCalledWith("novas");
    expect(dados.setFiltroCategoria).toHaveBeenCalledWith("Peças");
    expect(screen.queryByRole("dialog", { name: "Filtrar e ordenar" })).not.toBeInTheDocument();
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
    expect(folha.getByText(/Sua maior receita do mês foi/)).toBeVisible();

    await user.click(folha.getByRole("button", { name: "Fechar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});
