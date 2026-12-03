import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { linhaDaReceita, type GrupoLista } from "../utils";
import { IncomeList } from "./IncomeList";

const hoje = "2026-12-15";
const revisao: ReceitaDadosUI = {
    id: 1, usuarioId: 1, descricao: "Revisão", categoria: "Serviços", status: "Pendente", data: hoje, valor: 300,
};
const motor: ReceitaDadosUI = { ...revisao, id: 2, descricao: "Motor", data: "2026-12-18", valor: 4800 };

const grupos: GrupoLista[] = [
    { bloco: "hoje", dias: [{ data: hoje, itens: [linhaDaReceita(revisao, hoje)], total: { valor: 300, quantidade: 1 } }] },
    { bloco: "proximas", dias: [{ data: motor.data, itens: [linhaDaReceita(motor, hoje)], total: { valor: 4800, quantidade: 1 } }] },
];
const blocos = {
    hoje: { valor: 300, quantidade: 1 },
    proximas: { valor: 4800, quantidade: 1 },
    anteriores: { valor: 0, quantidade: 0 },
};

function montar(listaGrupos = grupos) {
    const acoes = { onReceber: vi.fn(), onEditar: vi.fn(), onExcluir: vi.fn() };
    render(<IncomeList grupos={listaGrupos} blocos={blocos} hoje={hoje} {...acoes} />);
    return { user: userEvent.setup(), ...acoes };
}

describe("IncomeList", () => {
    it("should show each block with its count and total, and each day with its total", () => {
        montar();

        const proximas = screen.getByRole("region", { name: "Próximas" });
        expect(within(proximas).getByText("1 receita")).toBeVisible();
        expect(within(proximas).getAllByText("+ R$ 4.800,00")).toHaveLength(3);
        expect(within(proximas).getByRole("heading", { level: 3, name: "18 dez" })).toBeVisible();
        expect(within(proximas).getByText("em 3 dias")).toBeVisible();
        expect(within(screen.getByRole("region", { name: "Hoje" })).getByText("Revisão")).toBeVisible();
    });

    it("should pass the receipt of the clicked row to each action", async () => {
        const { user, onReceber, onEditar, onExcluir } = montar();
        const proximas = within(screen.getByRole("region", { name: "Próximas" }));

        await user.click(proximas.getByRole("button", { name: "Recebi" }));
        await user.click(proximas.getByRole("button", { name: "Editar" }));
        await user.click(proximas.getByRole("button", { name: "Excluir" }));
        expect(onReceber).toHaveBeenCalledExactlyOnceWith(motor);
        expect(onEditar).toHaveBeenCalledExactlyOnceWith(motor);
        expect(onExcluir).toHaveBeenCalledExactlyOnceWith(motor);
    });

    it("should list the days without block headers when not grouped", () => {
        montar([{ bloco: null, dias: grupos.flatMap(({ dias }) => dias) }]);

        expect(screen.queryByRole("region")).not.toBeInTheDocument();
        expect(screen.getByRole("heading", { level: 3, name: "Hoje" })).toBeVisible();
        expect(screen.getByRole("heading", { level: 3, name: "18 dez" })).toBeVisible();
    });
});
