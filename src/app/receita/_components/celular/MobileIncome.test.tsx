import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import type { ItemLista, ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import type { useReceita } from "../../useReceita";
import { agruparLista } from "@/lib/utils/listaLancamentos";
import { MobileIncome } from "./MobileIncome";

const hoje = "2026-12-15";
const receita: ItemLista = {
    id: 1, observacoes: "", data: hoje, descricao: "Revisão de motor",
    categoria: "Serviços", valor: 4800, status: "pendente",
};
const zero = { quantidade: 0, valor: 0 };
const resumo: ResumoLancamentos = {
    periodo: { total: 4800, pago: 0, pendente: 4800, quantidade: 1, media: 4800 },
    porCategoria: [], seisMeses: [], comparacao: { pago: 0, pagoAnterior: 0 },
    contagem: { todos: 1, pago: 0, pendente: 1 },
    atrasadas: { quantidade: 0, valor: 0, porMes: [] },
    encontradas: { quantidade: 1, valor: 4800 },
    blocos: { hoje: { quantidade: 1, valor: 4800 }, proximas: zero, anteriores: zero },
};

function montar(parcial: Partial<ReturnType<typeof useReceita>> = {}) {
    const itens = [receita];
    const tela: ReturnType<typeof useReceita> = {
        hoje, larga: false, periodo: { de: "2026-12", ate: "2026-12" },
        hrefsTipos: { despesa: "/despesa?mes=12&ano=2026", receita: "/receita?mes=12&ano=2026" },
        adiantar: () => ({ onPointerEnter: () => {}, onFocus: () => {} }),
        ordem: "hoje", busca: "", filtroStatus: "todos", filtroCategoria: "todas", verAtrasadas: false,
        temFiltro: false, categorias: [{ id: 1, nome: "Serviços", natureza: "receita", ativo: true, usuarioId: 1, dreGrupo: "RECEITA_BRUTA" }],
        page: 1, pageSize: 10, totalPaginas: 1, itens, resumo,
        grupos: agruparLista(itens, { [hoje]: resumo.blocos.hoje }, hoje, "hoje"),
        carregando: false, erro: false, setPeriodo: vi.fn(), setOrdem: vi.fn(), setBusca: vi.fn(), setFiltroStatus: vi.fn(),
        setFiltroCategoria: vi.fn(), setVerAtrasadas: vi.fn(), limparFiltros: vi.fn(), setPageSize: vi.fn(),
        irParaPagina: vi.fn(), verMais: vi.fn(), recarregar: vi.fn(), abrirNova: vi.fn(),
        dicas: { lista: [], erro: false, nomeDoMes: "dezembro", nomeDoMesAnterior: "novembro", lancar: vi.fn(), verCategoria: vi.fn() }, editar: vi.fn(),
        baixar: vi.fn().mockResolvedValue(true), excluir: vi.fn(), ...parcial,
    };
    render(<ContextoBusca.Provider value={{ abrir: vi.fn() }}><MobileIncome tela={tela} /></ContextoBusca.Provider>);
    return { tela, user: userEvent.setup() };
}

describe("MobileIncome", () => {
    it("should show nothing when no receipt is overdue", () => {
        montar();

        expect(screen.queryByRole("complementary", { name: "Receitas atrasadas" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Ver" })).not.toBeInTheDocument();
    });

    it("should count the filters in use and clear them from the filters sheet", async () => {
        const { tela, user } = montar({ ordem: "novas", filtroCategoria: "Serviços", temFiltro: true });

        await user.click(screen.getByRole("button", { name: "Filtrar e ordenar, 2 em uso" }));
        const filtros = within(screen.getByRole("dialog", { name: "Filtrar e ordenar" }));
        await user.click(filtros.getByRole("button", { name: "Limpar" }));

        expect(tela.limparFiltros).toHaveBeenCalledOnce();
        expect(tela.setOrdem).toHaveBeenCalledWith("hoje");
        expect(screen.queryByRole("dialog", { name: "Filtrar e ordenar" })).not.toBeInTheDocument();
    });

    it("should close the period sheet without changing the period on cancel", async () => {
        const { tela, user } = montar();

        await user.click(screen.getByRole("button", { name: "Dezembro 2026" }));
        const periodo = within(screen.getByRole("dialog", { name: "Período" }));
        await user.click(periodo.getByRole("button", { name: "Cancelar" }));

        expect(tela.setPeriodo).not.toHaveBeenCalled();
        expect(screen.queryByRole("dialog", { name: "Período" })).not.toBeInTheDocument();
        expect(screen.getByText("Revisão de motor")).toBeVisible();
    });

    it("should offer a new receipt when the period has none", async () => {
        const { tela, user } = montar({ itens: [], grupos: [] });

        expect(screen.getByText("Nenhuma receita neste período.")).toBeVisible();
        await user.click(screen.getByRole("button", { name: "+ Nova receita" }));
        expect(tela.abrirNova).toHaveBeenCalledOnce();
    });

    it("should replace the list with an error message when loading fails", () => {
        montar({ erro: true });

        const lista = within(screen.getByRole("region", { name: "Lista de receitas" }));
        expect(lista.getByRole("status")).toHaveTextContent("Não foi possível carregar");
        expect(screen.queryByText("Revisão de motor")).not.toBeInTheDocument();
    });
});
