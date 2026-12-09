import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import RelatorioPage from "./page";
import { telaDeTeste, type TelaRelatorio } from "./telaDeTeste";
import { useRelatorio } from "./useRelatorio";

vi.mock("./useRelatorio");
vi.mock("@/lib/hooks/useTelaLarga", () => ({ useTelaLarga: () => false, useTelaMedida: () => true }));
vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ isAuthenticated: true, isLoading: false }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

function montarTela(parcial?: Partial<TelaRelatorio>) {
    const tela = telaDeTeste(parcial);
    vi.mocked(useRelatorio).mockReturnValue(tela);
    const abrirBusca = vi.fn();
    render(<ContextoBusca.Provider value={{ abrir: abrirBusca }}><RelatorioPage /></ContextoBusca.Provider>);
    return { tela, abrirBusca };
}

beforeEach(() => vi.clearAllMocks());

describe("RelatorioPage on the phone", () => {
    it("should show the title with the period, search and the PDF button", async () => {
        const { tela, abrirBusca } = montarTela();

        expect(screen.getByRole("heading", { level: 1, name: /Relatórios/ })).toBeVisible();
        expect(screen.getByText("DRE · dezembro de 2026")).toBeVisible();
        expect(screen.getByRole("button", { name: "Exportar PDF" })).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Buscar em tudo" }));
        expect(abrirBusca).toHaveBeenCalled();
        await userEvent.click(screen.getByRole("button", { name: "Exportar PDF" }));
        expect(tela.exportarPdf).toHaveBeenCalled();
    });

    it("should list the periods and choose one", async () => {
        const { tela } = montarTela();
        const periodos = within(screen.getByRole("group", { name: "Período" }));
        for (const nome of ["Mês atual", "Trimestre", "Ano", "Personalizado"]) {
            expect(periodos.getByRole("button", { name: nome })).toBeVisible();
        }
        await userEvent.click(periodos.getByRole("button", { name: "Trimestre" }));
        expect(tela.escolherPeriodo).toHaveBeenCalledWith("trimestre");
    });

    it("should start on the summary tab with totals without cents, the R$ 100 split and the indicators", () => {
        montarTela();

        expect(screen.getByRole("tab", { name: "Resumo" })).toHaveAttribute("aria-selected", "true");
        expect(screen.getByRole("tab", { name: "DRE" })).toHaveAttribute("aria-selected", "false");
        expect(screen.getByRole("tab", { name: "Evolução" })).toBeVisible();

        expect(screen.getByText("R$ 79.260")).toBeVisible();
        expect(screen.getByText("▲ 12% contra novembro")).toBeVisible();
        expect(screen.getByText("R$ 22.575")).toBeVisible();
        expect(screen.getByRole("heading", { name: "De cada R$ 100 que entraram" })).toBeVisible();
        expect(screen.getByText("R$ 25,55")).toBeVisible();
        expect(screen.getByRole("heading", { name: "Indicadores de Performance" })).toBeVisible();
    });

    it("should show the DRE tab with every group closed", async () => {
        montarTela();
        await userEvent.click(screen.getByRole("tab", { name: "DRE" }));

        const grupos = ["Custo dos serviços", "Despesas operacionais", "Despesas financeiras"]
            .map((nome) => screen.getByRole("button", { name: new RegExp(nome) }));
        for (const grupo of grupos) expect(grupo).toHaveAttribute("aria-expanded", "false");
        for (const grupo of grupos) expect(grupo).not.toHaveTextContent(/linhas?/);
        expect(screen.queryByText("(-) Fornecedores")).not.toBeInTheDocument();

        await userEvent.click(grupos[0]);
        expect(screen.getByText("(-) Fornecedores")).toBeVisible();
    });

    it("should show the current month on the chart and switch on tap", async () => {
        montarTela();
        await userEvent.click(screen.getByRole("tab", { name: "Evolução" }));

        const quadro = () => within(screen.getByRole("region", { name: "Valores do mês" }));
        expect(quadro().getByText("dez/26")).toBeVisible();
        expect(quadro().getByText("R$ 84.320,00")).toBeVisible();

        await userEvent.click(screen.getByRole("button", { name: "nov" }));
        expect(screen.getByRole("button", { name: "nov" })).toHaveAttribute("aria-pressed", "true");
        expect(quadro().getByText("nov/26")).toBeVisible();
        expect(quadro().getByText("R$ 75.280,00")).toBeVisible();
        expect(quadro().getByText("Lucro")).toBeVisible();
        expect(quadro().getByText("R$ 15.914,50")).toBeVisible();
        expect(screen.getByRole("heading", { name: "Evolução Mensal" })).toBeVisible();
    });

    it("should open the custom period sheet", () => {
        montarTela({ calendarioAberto: true });
        expect(screen.getByText("Toque na data inicial")).toBeVisible();
        expect(screen.getByText("dezembro 2026")).toBeVisible();
    });

    it("should ask to open the calendar from the custom chip", async () => {
        const { tela } = montarTela();
        await userEvent.click(screen.getByRole("button", { name: "Personalizado" }));
        expect(tela.escolherPeriodo).toHaveBeenCalledWith("personalizado");
    });

    it("should show the loading screen and the error retry", async () => {
        montarTela({ estado: "carregando" });
        expect(screen.getByText("Fazendo as contas…")).toBeVisible();
        expect(screen.getByRole("button", { name: "Exportar PDF" })).toBeDisabled();
    });
});
