import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Dica } from "@/lib/types/dicas.types";
import type { DicasTela } from "@/lib/hooks/lancamento/useDicas";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import { ListHeader } from "./ListHeader";

const maior: Dica = { tipo: "maior", descricao: "Folha de pagamento", valor: 18600, data: "2026-12-10" };

function dicasTela(lista: Dica[] | undefined): DicasTela {
    return { lista, erro: false, nomeDoMes: "dezembro", nomeDoMesAnterior: "novembro", lancar: vi.fn(), verCategoria: vi.fn() };
}

function renderizar(dicas = dicasTela([]), onNova = vi.fn()) {
    render(
        <ContextoBusca.Provider value={{ abrir: vi.fn() }}>
            <ListHeader titulo="Receitas" tipo="receita" rotuloNovo="+ Nova receita" classeDicas="bg-pendente text-primary hover:bg-pendente"
                periodo={{ de: "2026-12", ate: "2026-12" }} onPeriodoChange={vi.fn()} onNova={onNova} dicas={dicas} />
        </ContextoBusca.Provider>,
    );
}

describe("ListHeader", () => {
    it("should show the title and period and open a new receipt", async () => {
        const onNova = vi.fn();
        renderizar(dicasTela([]), onNova);

        expect(screen.getByRole("heading", { level: 1, name: "Receitas" })).toBeVisible();
        expect(screen.getByRole("button", { name: "Dezembro 2026" })).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "+ Nova receita" }));
        expect(onNova).toHaveBeenCalledOnce();
    });

    it("should show how many tips there are on the button", () => {
        renderizar(dicasTela([maior, maior, maior, maior]));
        expect(screen.getByRole("button", { name: "Dicas, 4" })).toHaveTextContent("Dicas4");
    });

    it("should show the button without a number when there is no tip or while loading", () => {
        renderizar(dicasTela([]));
        expect(screen.getByRole("button", { name: "Dicas" })).toHaveTextContent(/^Dicas$/);
    });

    it("should open and close the tips box", async () => {
        renderizar(dicasTela([maior]));

        await userEvent.click(screen.getByRole("button", { name: "Dicas, 1" }));
        expect(screen.getByRole("dialog", { name: "Dicas do mês atual (dezembro)" })).toBeVisible();
        expect(screen.getByText("Folha de pagamento")).toBeVisible();

        await userEvent.click(screen.getByRole("button", { name: "Fechar dicas" }));
        expect(screen.queryByRole("heading", { name: "Dicas do mês atual (dezembro)" })).not.toBeInTheDocument();
    });
});
