import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import RelatorioPage from "./page";
import { telaDeTeste, type TelaRelatorio } from "./telaDeTeste";
import { useRelatorio } from "./useRelatorio";

vi.mock("./useRelatorio");
vi.mock("@/lib/hooks/useTelaLarga", () => ({ useTelaLarga: () => true, useTelaMedida: () => true }));
vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ isAuthenticated: true, isLoading: false }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

function montarTela(parcial?: Partial<TelaRelatorio>) {
    const tela = telaDeTeste(parcial);
    vi.mocked(useRelatorio).mockReturnValue(tela);
    render(<ContextoBusca.Provider value={{ abrir: vi.fn() }}><RelatorioPage /></ContextoBusca.Provider>);
    return tela;
}

const textoInteiro = (texto: string) => (_: string, elemento: Element | null) => elemento?.textContent === texto;

beforeEach(() => vi.clearAllMocks());

describe("RelatorioPage", () => {
    it("should show the header with the periods and the PDF export", async () => {
        const tela = montarTela();

        expect(screen.getByRole("heading", { level: 1, name: "Relatórios" })).toBeVisible();
        expect(screen.getByText("Demonstrativo de Resultado do Exercício (DRE)")).toBeVisible();
        const periodos = within(screen.getByRole("group", { name: "Período" }));
        for (const nome of ["Mês atual", "Trimestre (3 meses)", "Ano atual", "Período personalizado"]) {
            expect(periodos.getByRole("button", { name: nome })).toBeVisible();
        }
        expect(periodos.getByRole("button", { name: "Mês atual" })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("button", { name: "Exportar PDF" })).toBeVisible();

        await userEvent.click(periodos.getByRole("button", { name: "Ano atual" }));
        expect(tela.escolherPeriodo).toHaveBeenCalledWith("ano");
        await userEvent.click(screen.getByRole("button", { name: "Exportar PDF" }));
        expect(tela.exportarPdf).toHaveBeenCalled();
    });

    it("should show the custom range on the custom period button", () => {
        montarTela({ periodo: "personalizado", rotulos: { botao: "05/12 a 12/12/2026", subtituloCelular: "", pilulaPdf: "", deCemReais: "do período" } });
        expect(screen.getByRole("button", { name: "05/12 a 12/12/2026" })).toHaveAttribute("aria-pressed", "true");
    });

    it("should show the four totals with the comparison and the margins", () => {
        montarTela();

        const totais = within(screen.getByRole("region", { name: "Totais do período" }));
        expect(totais.getByText("R$ 79.260,00")).toBeVisible();
        expect(totais.getByText("▲ 12%")).toBeVisible();
        expect(totais.getByText("contra novembro")).toBeVisible();
        expect(totais.getByText("R$ 57.720,00")).toBeVisible();
        expect(totais.getByText("Margem: 72,8%")).toBeVisible();
        expect(totais.getByText("R$ 24.736,00")).toBeVisible();
        expect(totais.getByText("R$ 22.574,50")).toBeVisible();
        expect(totais.getByText("Margem: 28,5%")).toBeVisible();
    });

    it("should say when there is no base to compare", () => {
        const base = telaDeTeste();
        montarTela({ comparacao: { ...base.comparacao!, variacao: null } });
        expect(screen.getByText("Sem base para comparar")).toBeVisible();
    });

    it("should explain the percentage column in a tooltip on the help icon", async () => {
        montarTela();

        const dre = within(screen.getByRole("region", { name: "Demonstrativo de Resultado (DRE)" }));
        expect(dre.getByText(/Clique num grupo para abrir ou fechar\./)).toBeVisible();
        expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

        await userEvent.hover(dre.getByRole("button", { name: "O que é a coluna % rec. líq." }));
        expect(await screen.findByRole("tooltip")).toHaveTextContent(
            "A coluna “% rec. líq.” mostra quanto cada linha representa da receita líquida.",
        );
    });

    it("should show the DRE with open and closed groups", async () => {
        montarTela();

        const dre = within(screen.getByRole("region", { name: "Demonstrativo de Resultado (DRE)" }));
        expect(dre.getByText("% rec. líq.")).toBeVisible();
        expect(dre.getByText("106,4%")).toBeVisible();

        const custo = dre.getByRole("button", { name: /Custo dos serviços/ });
        expect(custo).not.toHaveTextContent(/linhas?/);
        expect(custo).toHaveAttribute("aria-expanded", "true");
        expect(dre.getByText("(-) Fornecedores")).toBeVisible();

        const operacionais = dre.getByRole("button", { name: /Despesas operacionais/ });
        expect(operacionais).not.toHaveTextContent(/linhas?/);
        expect(operacionais).toHaveAttribute("aria-expanded", "false");
        expect(dre.queryByText("(-) Seguros")).not.toBeInTheDocument();

        await userEvent.click(operacionais);
        expect(operacionais).toHaveAttribute("aria-expanded", "true");
        expect(dre.getByText("(-) Seguros")).toHaveAttribute("title", "(-) Seguros");
    });

    it("should show the indicators, the monthly evolution and the R$ 100 split", () => {
        montarTela();

        const indicadores = within(screen.getByRole("region", { name: "Indicadores de Performance" }));
        const bruta = within(indicadores.getByRole("listitem", { name: "Margem Bruta" }));
        expect(bruta.getByText("Excelente")).toBeVisible();
        expect(bruta.getByText("72,83%")).toBeVisible();

        const mensal = within(screen.getByRole("region", { name: "Evolução Mensal" }));
        expect(mensal.getAllByRole("row")).toHaveLength(4);
        for (const mes of ["Out 2026", "Nov 2026", "Dez 2026"]) expect(mensal.getByText(mes)).toBeVisible();
        expect(mensal.getByText(textoInteiro("30,0%"))).toBeVisible();

        expect(screen.getByRole("region", { name: "Evolução Financeira" })).toBeVisible();
        expect(screen.getByRole("heading", { name: /De cada R\$ 100 que entraram/ })).toBeVisible();
    });

    it("should show the loading screen while the report is calculated", () => {
        montarTela({ estado: "carregando" });

        expect(screen.getByText("Fazendo as contas…")).toBeVisible();
        expect(screen.getByRole("button", { name: "Exportar PDF" })).toBeDisabled();
        expect(screen.queryByRole("region", { name: "Demonstrativo de Resultado (DRE)" })).not.toBeInTheDocument();
    });

    it("should offer a retry when the report fails", async () => {
        const tela = montarTela({ estado: "erro", dados: null });

        expect(screen.getByText("Não foi possível carregar o relatório.")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
        expect(tela.tentarDeNovo).toHaveBeenCalled();
        expect(screen.getByRole("button", { name: "Exportar PDF" })).toBeDisabled();
    });
});
