import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { contaNaTela } from "../calendarioUtils";
import { ListaDoDia } from "./ListaDoDia";

const hoje = "2026-12-15";

const despesa = (id: number, descricao: string, valor: number): ContaCalendario => ({
    id, tipo: "despesa", descricao, categoria: "Peças", valor, data: "2026-12-22", status: "pendente", observacoes: "",
});

const contas = [despesa(1, "Bico injetor", 2150), despesa(2, "Filtro de óleo", 890), despesa(3, "Correia", 640)]
    .map((conta) => contaNaTela(conta, hoje));

function renderizar() {
    const handlers = { onFechar: vi.fn(), onAbrir: vi.fn(), onBaixar: vi.fn() };
    render(<ListaDoDia data="2026-12-22" tipo="despesa" contas={contas} total={3680} hoje={hoje} {...handlers} />);
    return handlers;
}

describe("ListaDoDia", () => {
    it("should list the paid accounts of the day, with their total and without the settle button", () => {
        const pagas = [
            { ...despesa(4, "Óleo", 350), status: "pago" as const },
            { ...despesa(5, "Pneu", 900), status: "pago" as const },
        ].map((conta) => contaNaTela(conta, hoje));
        render(<ListaDoDia data="2026-12-22" tipo="pagas" contas={pagas} total={1250} hoje={hoje}
            onFechar={vi.fn()} onAbrir={vi.fn()} onBaixar={vi.fn()} />);

        const caixa = within(screen.getByRole("dialog", { name: "22 de dezembro" }));
        expect(caixa.getByText("Pagas")).toBeInTheDocument();
        expect(caixa.getByText("2 pagas · − R$ 1.250,00")).toBeInTheDocument();
        expect(caixa.getAllByRole("listitem")).toHaveLength(2);
        expect(caixa.queryByRole("button", { name: /^Paguei/ })).not.toBeInTheDocument();
    });

    it("should list every account of the type on that day, with the total", () => {
        renderizar();

        const caixa = within(screen.getByRole("dialog", { name: "22 de dezembro" }));
        expect(caixa.getByText("Despesas")).toBeInTheDocument();
        expect(caixa.getByText("3 despesas · − R$ 3.680,00")).toBeInTheDocument();
        expect(caixa.getAllByRole("listitem")).toHaveLength(3);
        for (const nome of ["Bico injetor", "Filtro de óleo", "Correia"]) expect(caixa.getByText(nome)).toBeInTheDocument();
    });

    it("should open the clicked account", async () => {
        const { onAbrir } = renderizar();

        await userEvent.click(screen.getByRole("button", { name: /^Filtro de óleo/ }));
        expect(onAbrir).toHaveBeenCalledExactlyOnceWith(contas[1]);
    });

    it("should settle an account and close", async () => {
        const { onBaixar, onFechar } = renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Paguei Correia" }));
        expect(onBaixar).toHaveBeenCalledExactlyOnceWith(contas[2]);

        // O "Fechar" do X e o do rodapé fazem o mesmo.
        await userEvent.click(screen.getAllByRole("button", { name: "Fechar" })[1]);
        expect(onFechar).toHaveBeenCalled();
    });
});
