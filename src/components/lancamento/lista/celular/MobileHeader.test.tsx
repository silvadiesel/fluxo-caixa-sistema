import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { DicasTela } from "@/lib/hooks/lancamento/useDicas";
import type { Dica } from "@/lib/types/dicas.types";
import type { Periodo } from "@/lib/utils/periodo";
import { MobileHeader } from "./MobileHeader";

const maior: Dica = { tipo: "maior", descricao: "Contrato", valor: 1500, data: "2026-12-03" };

function dicasTela(lista: Dica[] = []): DicasTela {
    return { lista, erro: false, nomeDoMes: "dezembro", nomeDoMesAnterior: "novembro", lancar: vi.fn(), verCategoria: vi.fn() };
}

function montar(periodo: Periodo, filtrosAtivos = 0, dicas = dicasTela(), dicasEmCaixa = false) {
    const acoes = { onBuscar: vi.fn(), onAbrirFiltros: vi.fn(), onAbrirPeriodo: vi.fn(), onAbrirDicas: vi.fn() };
    render(<MobileHeader ativo="receita" hrefs={{ despesa: "/despesa", receita: "/receita" }}
        periodo={periodo} filtrosAtivos={filtrosAtivos} dicas={dicas} dicasEmCaixa={dicasEmCaixa} {...acoes} />);
    return { ...acoes, user: userEvent.setup() };
}

describe("MobileHeader", () => {
    it("should show how many tips there are and open them", async () => {
        const { onAbrirDicas, user } = montar({ de: "2026-12", ate: "2026-12" }, 0, dicasTela([maior, maior, maior]));

        await user.click(screen.getByRole("button", { name: "Dicas · 3" }));
        expect(onAbrirDicas).toHaveBeenCalledOnce();
    });

    it("should show the tips button without a number when there is none", () => {
        montar({ de: "2026-12", ate: "2026-12" }, 0, dicasTela([]));
        expect(screen.getByRole("button", { name: "Dicas" })).toBeVisible();
    });

    it("should open the tips box instead of the sheet on a tablet", async () => {
        const { onAbrirDicas, user } = montar({ de: "2026-12", ate: "2026-12" }, 0, dicasTela([maior]), true);

        await user.click(screen.getByRole("button", { name: "Dicas · 1" }));

        expect(screen.getByRole("dialog", { name: "Dicas do mês atual (dezembro)" })).toBeVisible();
        expect(onAbrirDicas).not.toHaveBeenCalled();
    });

    it("should mark Expenses as current and keep the period in the Income link", () => {
        render(<MobileHeader
            ativo="despesa"
            hrefs={{ despesa: "/despesa?mes=3&ano=2026&ate=2026-05", receita: "/receita?mes=3&ano=2026&ate=2026-05" }}
            periodo={{ de: "2026-03", ate: "2026-05" }}
            filtrosAtivos={0} onBuscar={vi.fn()} onAbrirFiltros={vi.fn()} onAbrirPeriodo={vi.fn()} onAbrirDicas={vi.fn()}
            dicas={dicasTela()} dicasEmCaixa={false}
        />);

        expect(screen.getByRole("link", { name: "Despesas", current: "page" })).toBeVisible();
        const receitas = screen.getByRole("link", { name: "Receitas", current: false });
        expect(receitas).toHaveAttribute("href", "/receita?mes=3&ano=2026&ate=2026-05");
    });

    it("should tell how many filters are in use and open the filters", async () => {
        const { onAbrirFiltros, user } = montar({ de: "2026-12", ate: "2026-12" }, 2);

        await user.click(screen.getByRole("button", { name: "Filtrar e ordenar, 2 em uso" }));
        expect(onAbrirFiltros).toHaveBeenCalledOnce();
    });

    it("should show the whole year as the period and open the period picker", async () => {
        const { onAbrirPeriodo, user } = montar({ de: "2026-01", ate: "2026-12" });

        expect(screen.getByRole("button", { name: "Filtrar e ordenar" })).toBeVisible();
        await user.click(screen.getByRole("button", { name: "2026 inteiro" }));
        expect(onAbrirPeriodo).toHaveBeenCalledOnce();
    });
});
