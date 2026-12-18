import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { FolhaAtrasadas } from "./FolhaAtrasadas";

const hoje = "2026-12-15";

const internet: ContaCalendario = {
    id: 1, tipo: "despesa", descricao: "Internet", categoria: "Contas fixas", valor: 189.9,
    data: "2026-12-10", status: "pendente", observacoes: "",
};
const garantia: ContaCalendario = {
    id: 2, tipo: "receita", descricao: "Garantia", categoria: "Serviços", valor: 1500,
    data: "2026-11-20", status: "pendente", observacoes: "",
};

function renderizar(props: Partial<Parameters<typeof FolhaAtrasadas>[0]> = {}) {
    const handlers = { onOpenChange: vi.fn(), onBaixar: vi.fn(), verMais: vi.fn(), tentarDeNovo: vi.fn() };
    render(
        <FolhaAtrasadas contas={[internet, garantia]} estado="pronto" temMais={false} hoje={hoje}
            {...handlers} {...props} />,
    );
    return { ...handlers, folha: within(screen.getByRole("dialog", { name: "Em atraso" })) };
}

describe("FolhaAtrasadas", () => {
    it("should list the overdue accounts and settle each one", async () => {
        const { folha, onBaixar } = renderizar();

        expect(folha.getByText("Internet")).toBeInTheDocument();
        expect(folha.getByText("R$ 189,90")).toBeInTheDocument();
        expect(folha.getByText("Garantia")).toBeInTheDocument();
        expect(folha.getByText("R$ 1.500,00")).toBeInTheDocument();

        await userEvent.click(folha.getByRole("button", { name: "Paguei Internet" }));
        expect(onBaixar).toHaveBeenLastCalledWith(internet);
        await userEvent.click(folha.getByRole("button", { name: "Recebi Garantia" }));
        expect(onBaixar).toHaveBeenLastCalledWith(garantia);
    });

    it("should hide Ver mais when there is nothing more", () => {
        const { folha } = renderizar();

        expect(folha.queryByRole("button", { name: "Ver mais" })).not.toBeInTheDocument();
    });

    it("should load more accounts with Ver mais", async () => {
        const { folha, verMais } = renderizar({ temMais: true });

        await userEvent.click(folha.getByRole("button", { name: "Ver mais" }));

        expect(verMais).toHaveBeenCalledOnce();
    });

    it("should show the loading dots, not Ver mais, while loading", () => {
        const { folha } = renderizar({ contas: [], estado: "carregando", temMais: true });

        expect(folha.getByRole("status")).toBeInTheDocument();
        expect(folha.queryByRole("button", { name: "Ver mais" })).not.toBeInTheDocument();
    });

    it("should say the list failed and try again", async () => {
        const { folha, tentarDeNovo } = renderizar({ contas: [], estado: "erro", temMais: true });

        expect(folha.getByText("Não foi possível carregar")).toBeInTheDocument();
        expect(folha.queryByRole("button", { name: "Ver mais" })).not.toBeInTheDocument();
        await userEvent.click(folha.getByRole("button", { name: "Tentar de novo" }));

        expect(tentarDeNovo).toHaveBeenCalledOnce();
    });

    it("should close with Fechar", async () => {
        const { folha, onOpenChange } = renderizar();

        await userEvent.click(folha.getByRole("button", { name: "Fechar" }));

        expect(onOpenChange).toHaveBeenCalledWith(false);
    });
});
