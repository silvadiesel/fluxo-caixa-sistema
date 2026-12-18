import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import { telaDeTeste, type TelaRelatorio } from "../../telaDeTeste";
import { RelatorioCelular } from "./RelatorioCelular";

function montar(parcial?: Partial<TelaRelatorio>, { comExportar = true } = {}) {
    const tela = telaDeTeste(parcial);
    const onExportar = comExportar ? vi.fn() : undefined;
    render(
        <ContextoBusca.Provider value={{ abrir: vi.fn() }}>
            <RelatorioCelular tela={tela} onExportar={onExportar} />
        </ContextoBusca.Provider>,
    );
    return { tela, onExportar };
}

describe("RelatorioCelular", () => {
    it("should show the error and retry when tapping the button", async () => {
        const { tela } = montar({ estado: "erro", dados: null });

        expect(screen.getByRole("status")).toHaveTextContent("Não foi possível carregar o relatório.");
        expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Exportar PDF" })).toBeDisabled();

        await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
        expect(tela.tentarDeNovo).toHaveBeenCalledTimes(1);
    });

    it("should show the loading screen without tabs nor values while loading", () => {
        montar({ estado: "carregando", dados: null });

        expect(screen.getByRole("heading", { name: "Fazendo as contas…" })).toBeVisible();
        expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Tentar de novo" })).not.toBeInTheDocument();
        expect(screen.queryByText("R$ 79.260")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Exportar PDF" })).toBeDisabled();
    });

    it("should show the tabs and the summary values when ready, and export the PDF", async () => {
        const { onExportar } = montar();

        expect(screen.getByRole("tab", { name: "Resumo" })).toHaveAttribute("aria-selected", "true");
        expect(screen.getByText("R$ 79.260")).toBeVisible();
        expect(screen.queryByText("Fazendo as contas…")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Tentar de novo" })).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "Exportar PDF" }));
        expect(onExportar).toHaveBeenCalledTimes(1);
    });

    it("should keep the PDF button disabled when ready but without an export handler", () => {
        montar({}, { comExportar: false });
        expect(screen.getByRole("button", { name: "Exportar PDF" })).toBeDisabled();
    });
});
