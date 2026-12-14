import { render, screen, within } from "@testing-library/react";
import { useState } from "react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import ExpensePage from "./page";
import { useDespesa } from "./useDespesa";
import { agruparLista } from "@/lib/utils/listaLancamentos";

vi.mock("./useDespesa");
vi.mock("@/lib/hooks/useTelaLarga", () => ({ useTelaLarga: vi.fn(() => true), useTelaMedida: () => true }));
vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ isAuthenticated: true, isLoading: false }),
}));
vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: vi.fn() }),
}));

const hoje = "2026-12-15";
const itens = ["2026-12-15", "2026-12-20", "2026-12-10"].map((data, index) => ({
    id: index + 1, data, descricao: `Conta ${index + 1}`, categoria: "Peças e insumos",
    valor: 100, status: "pendente" as const, observacoes: "",
}));
const zero = { quantidade: 0, valor: 0 };
const resumo: ResumoLancamentos = {
    periodo: { total: 84320, pago: 71920, pendente: 12400, quantidade: 23, media: 3666.09 },
    porCategoria: [{ categoria: "Peças e insumos", valor: 11800, valorAnterior: 10000 }, { categoria: "Contas fixas", valor: 9700, valorAnterior: 10000 }],
    comparacao: { pago: 71920, pagoAnterior: 62880 },
    seisMeses: [{ mes: "2026-11", pago: 62880 }, { mes: "2026-12", pago: 71920 }],
    contagem: { todos: 23, pago: 18, pendente: 5 },
    atrasadas: { quantidade: 2, valor: 5600, porMes: [{ mes: "2026-10", quantidade: 1 }, { mes: "2026-12", quantidade: 1 }] },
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

function dadosDaTela(parcial: Partial<ReturnType<typeof useDespesa>> = {}): ReturnType<typeof useDespesa> {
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

function montarTela(parcial?: Partial<ReturnType<typeof useDespesa>>) {
    const dados = dadosDaTela(parcial);
    vi.mocked(useTelaLarga).mockReturnValue(dados.larga);
    vi.mocked(useDespesa).mockImplementation(function useDespesaDeTeste() {
        const [verAtrasadas, salvarVerAtrasadas] = useState(dados.verAtrasadas);
        return {
            ...dados,
            larga: useTelaLarga(),
            verAtrasadas,
            setVerAtrasadas: (valor) => {
                dados.setVerAtrasadas(valor);
                salvarVerAtrasadas(valor);
            },
        };
    });
    render(<ContextoBusca.Provider value={{ abrir: vi.fn() }}><ExpensePage /></ContextoBusca.Provider>);
    return dados;
}

beforeEach(() => vi.clearAllMocks());

describe("ExpensePage", () => {
    it("should show the period, expense totals, category trends and paid comparison", () => {
        montarTela();

        expect(screen.getByRole("heading", { name: "Despesas" })).toBeVisible();
        expect(screen.getByRole("button", { name: "Dezembro 2026" })).toBeVisible();
        const total = within(screen.getByRole("region", { name: "Despesas do mês" }));
        expect(total.getByText((_, elemento) => elemento?.textContent === "R$ 84.320,00")).toBeVisible();
        for (const texto of ["Já pago", "Ainda a pagar", "23 despesas · Média por despesa"]) {
            expect(total.getByText(texto)).toBeVisible();
        }

        const categorias = within(screen.getByRole("region", { name: "Despesas por categoria" }));
        expect(categorias.getByRole("button", { name: /Peças e insumos.*▲ 18%/ })).toBeVisible();
        expect(categorias.getByRole("button", { name: /Contas fixas.*▼ 3%/ })).toBeVisible();
        expect(categorias.queryByText(/Categoria com maior despesa/)).not.toBeInTheDocument();

        const comparacao = within(screen.getByRole("region", { name: "Comparação com o mês anterior" }));
        expect(comparacao.getByText("+ R$ 9.040,00")).toBeVisible();
        expect(comparacao.getByText("▲ 14%")).toBeVisible();
    });

    it("should show counts for every status except canceled", () => {
        montarTela();
        for (const nome of ["Todos 23", "Pago 18", "Pendente 5", "Cancelado"]) {
            expect(screen.getByRole("button", { name: nome })).toBeVisible();
        }
    });

    it("should show only the overdue expenses in the notice and toggle the overdue filter", async () => {
        const dados = montarTela();
        const aviso = screen.getByRole("complementary", { name: "Despesas vencidas" });
        expect(aviso).toHaveTextContent(/^!2 despesas vencidas · 1 de outubro, 1 de dezembro · R\$\s5\.600,00Ver vencidas$/);

        const user = userEvent.setup();
        await user.click(within(aviso).getByRole("button", { name: "Ver vencidas" }));
        expect(dados.setVerAtrasadas).toHaveBeenCalledWith(true);
        await user.click(screen.getByRole("button", { name: "Vencidas ✕" }));
        expect(dados.setVerAtrasadas).toHaveBeenCalledWith(false);
        expect(screen.queryByRole("button", { name: "Vencidas ✕" })).not.toBeInTheDocument();
    });

    it("should hide the notice if there are upcoming expenses but none overdue", () => {
        montarTela({ resumo: { ...resumo, atrasadas: { ...zero, porMes: [] } } });
        expect(screen.queryByRole("complementary", { name: "Despesas vencidas" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Ver vencidas" })).not.toBeInTheDocument();
    });

    it("should show the filtered expenses total and open the new expense form", async () => {
        const dados = montarTela();
        expect(screen.getByText("12 despesas encontradas · R$ 18.400,00")).toBeVisible();
        expect(screen.getByText("Página 1 de 2")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "+ Nova despesa" }));
        expect(dados.abrirNova).toHaveBeenCalledOnce();
    });

    it("should offer to create an expense in an empty period", async () => {
        const dados = montarTela({
            itens: [], grupos: [], resumo: {
                ...resumo, encontradas: zero, porCategoria: [],
                periodo: { total: 0, pago: 0, pendente: 0, quantidade: 0, media: 0 },
            },
        });
        expect(screen.getByText("Nenhuma despesa neste período.")).toBeVisible();
        await userEvent.click(within(screen.getByRole("region", { name: "Lista de despesas" }))
            .getByRole("button", { name: "+ Nova despesa" }));
        expect(dados.abrirNova).toHaveBeenCalledOnce();
    });

    it("should offer to clear the filters when there are no matching expenses", async () => {
        const dados = montarTela({ itens: [], grupos: [], temFiltro: true, resumo: { ...resumo, encontradas: zero } });
        expect(screen.getByText("Nenhuma despesa com esses filtros.")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
        expect(dados.limparFiltros).toHaveBeenCalledOnce();
    });

    it("should open the payment confirmation and pay on the selected date", async () => {
        const dados = montarTela({ baixar: vi.fn().mockResolvedValue(true) });
        const user = userEvent.setup();
        const bloco = screen.getByRole("region", { name: "Hoje" });

        await user.click(within(bloco).getByRole("button", { name: "Paguei" }));
        const modal = within(screen.getByRole("dialog", { name: "Marcar como paga?" }));
        expect(modal.getByText("Paga em")).toBeVisible();
        expect(dados.baixar).not.toHaveBeenCalled();
        await user.click(modal.getByRole("button", { name: "Sim, paguei" }));
        expect(dados.baixar).toHaveBeenCalledExactlyOnceWith(itens[0], hoje, expect.any(Function));
    });

    it("should open the expense deletion dialog from the list", async () => {
        const dados = montarTela({ excluir: vi.fn().mockResolvedValue(true) });
        const user = userEvent.setup();
        await user.click(within(screen.getByRole("region", { name: "Hoje" })).getByRole("button", { name: "Excluir" }));

        const modal = within(screen.getByRole("dialog", { name: "Excluir despesa?" }));
        expect(dados.excluir).not.toHaveBeenCalled();
        await user.click(modal.getByRole("button", { name: "Excluir" }));
        expect(dados.excluir).toHaveBeenCalledExactlyOnceWith(itens[0], expect.any(Function));
    });
});
