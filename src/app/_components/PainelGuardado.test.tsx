import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Investimento } from "@/lib/types/investimento.types";
import type { Atualizacao } from "../useGuardado";
import { ConteudoPainelGuardado, PainelGuardado } from "./PainelGuardado";

const cofrinho: Investimento = {
    id: 1, nome: "Cofrinho Nubank", tipo: "cofrinho",
    valores: [{ id: 2, valor: 3240, data: "2026-12-16" }, { id: 1, valor: 2900, data: "2026-11-14" }],
};
const cdb: Investimento = { id: 2, nome: "CDB Inter 120% CDI", tipo: "renda_fixa", valores: [{ id: 3, valor: 12500, data: "2026-12-10" }] };

function painel(extra: Partial<Parameters<typeof ConteudoPainelGuardado>[0]["painel"]> = {}) {
    return {
        hoje: "2026-12-19",
        expandidoId: null as number | null,
        alternar: vi.fn(),
        atualizacao: null as Atualizacao | null,
        abrirAtualizacao: vi.fn(),
        mudarAtualizacao: vi.fn(),
        cancelarAtualizacao: vi.fn(),
        salvarAtualizacao: vi.fn(),
        ...extra,
    };
}

const resumo = (destaque: { valor: number; desde: string } | null = null) => ({
    total: 15740,
    destaque,
    evolucao: [{ mes: "2026-11", total: 2900 }, { mes: "2026-12", total: 15740 }],
});

function renderizar(investimentos: Investimento[], p = painel(), acoes = { onNovo: vi.fn(), onEditar: vi.fn(), onExcluir: vi.fn() }) {
    render(<ConteudoPainelGuardado investimentos={investimentos} resumo={resumo()} painel={p} {...acoes} />);
    return { p, acoes };
}

describe("ConteudoPainelGuardado", () => {
    it("should show the total, the growth chart and the list of investments", () => {
        renderizar([cofrinho, cdb]);

        expect(screen.getByText("Total guardado")).toBeVisible();
        expect(screen.getByText("em 2 investimentos · fora das contas do caixa")).toBeVisible();
        expect(screen.getByRole("heading", { name: "Como cresceu" })).toBeVisible();
        const lista = within(screen.getByRole("list", { name: "Investimentos" }));
        expect(lista.getByText("Cofrinho Nubank")).toBeVisible();
        expect(lista.getByText("Renda fixa · atualizado 10/12")).toBeVisible();
        expect(lista.getByText("▲ 340,00")).toBeVisible();
    });

    it("should expand an investment when it is clicked", async () => {
        const { p } = renderizar([cofrinho, cdb]);
        await userEvent.click(screen.getByRole("button", { name: /CDB Inter/ }));
        expect(p.alternar).toHaveBeenCalledWith(2);
    });

    it("should show the history and the actions of the expanded investment", async () => {
        const { p, acoes } = renderizar([cofrinho, cdb], painel({ expandidoId: 1 }));

        expect(screen.getByText("14/11/2026")).toBeVisible();
        expect(screen.getByText("primeiro valor")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Atualizar valor" }));
        expect(p.abrirAtualizacao).toHaveBeenCalledWith(1);
        await userEvent.click(screen.getByRole("button", { name: "Editar" }));
        expect(acoes.onEditar).toHaveBeenCalledWith(1);
        await userEvent.click(screen.getByRole("button", { name: "Excluir investimento" }));
        expect(acoes.onExcluir).toHaveBeenCalledWith(1);
    });

    it("should take the new value right in the panel", async () => {
        const atualizacao: Atualizacao = { id: 1, valor: "3.240,00", data: "2026-12-19", enviando: false };
        const { p } = renderizar([cofrinho, cdb], painel({ expandidoId: 1, atualizacao }));

        await userEvent.type(screen.getByLabelText("Valor de hoje no banco"), "9");
        expect(p.mudarAtualizacao).toHaveBeenCalledWith({ valor: "3.240,009" });
        await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
        expect(p.salvarAtualizacao).toHaveBeenCalled();
        await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(p.cancelarAtualizacao).toHaveBeenCalled();
    });

    it("should name the only investment in the total", () => {
        renderizar([cofrinho], painel({ expandidoId: 1 }));

        expect(screen.queryByText("Total guardado")).not.toBeInTheDocument();
        expect(screen.getAllByText("Cofrinho Nubank")[0]).toBeVisible();
        expect(screen.getByText("1 investimento · fora das contas do caixa")).toBeVisible();
    });

    it("should say there is nothing yet when the list is empty", () => {
        renderizar([]);
        expect(screen.getByText(/Nenhum investimento anotado ainda/)).toBeVisible();
    });
});

describe("PainelGuardado", () => {
    it("should open the new investment form and close from the X", async () => {
        const onNovo = vi.fn();
        const onOpenChange = vi.fn();
        render(<PainelGuardado open onOpenChange={onOpenChange} onNovo={onNovo}>conteúdo</PainelGuardado>);

        expect(screen.getByRole("dialog", { name: "Guardado" })).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Novo investimento" }));
        expect(onNovo).toHaveBeenCalled();
        await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });
});
