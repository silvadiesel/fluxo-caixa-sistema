import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Lancamento } from "@/lib/types/lancamento.types";
import { LancamentoModal } from "./LancamentoModal";

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" } }),
}));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const categorias = [
    { id: 1, usuarioId: 1, natureza: "despesa", nome: "Peças e insumos", ativo: true },
    { id: 2, usuarioId: 1, natureza: "despesa", nome: "Aluguel", ativo: true },
];

const fetchMock = vi.fn();

function chamadasDeSalvar() {
    return fetchMock.mock.calls.filter(([url]) => !String(url).startsWith("/api/categoriaApi"));
}

const receitaSalva: Lancamento = {
    id: 3,
    tipo: "receita",
    descricao: "Retífica de motor",
    categoria: "Serviços",
    valor: 3600,
    data: "2026-12-15",
    status: "pendente",
    observacoes: null,
};

beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockImplementation(async (url: string) => {
        if (url.startsWith("/api/categoriaApi")) {
            return { ok: true, json: async () => ({ data: categorias }) };
        }
        // Salvar fica pendurado: o formulário continua "enviando" durante o teste.
        return new Promise(() => {});
    });
    vi.stubGlobal("fetch", fetchMock);
});

describe("LancamentoModal", () => {
    it("abre como nova despesa", () => {
        render(<LancamentoModal tipo="despesa" open onOpenChange={() => {}} onSalvo={() => {}} />);

        expect(screen.getByRole("dialog", { name: "Nova despesa" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Adicionar despesa" })).toBeInTheDocument();
    });

    it("abre a edição com os campos preenchidos", () => {
        render(
            <LancamentoModal
                tipo="receita"
                lancamento={receitaSalva}
                open
                onOpenChange={() => {}}
                onSalvo={() => {}}
            />,
        );

        expect(screen.getByRole("dialog", { name: "Editar receita" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Salvar alterações" })).toBeInTheDocument();
        expect(screen.getByLabelText("Descrição *")).toHaveValue("Retífica de motor");
        expect(screen.getByLabelText("Valor *")).toHaveValue("3.600,00");
        expect(screen.getByRole("combobox", { name: "Categoria *" })).toHaveTextContent("Serviços");
        expect(screen.getByRole("button", { name: "Data *" })).toHaveTextContent("15/12/2026");
    });

    it.each([
        ["receita", "Recebido"],
        ["despesa", "Pago"],
    ] as const)("mostra os três status da %s, começando em Pendente", (tipo, pago) => {
        render(<LancamentoModal tipo={tipo} open onOpenChange={() => {}} onSalvo={() => {}} />);

        const grupo = screen.getByRole("group", { name: "Status" });
        const botoes = within(grupo).getAllByRole("button");
        expect(botoes.map((b) => b.textContent)).toEqual([pago, "Pendente", "Cancelado"]);
        expect(within(grupo).getByRole("button", { name: "Pendente" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
    });

    it("mostra o campo de observação ao clicar em + Observação", async () => {
        const user = userEvent.setup();
        render(<LancamentoModal tipo="despesa" open onOpenChange={() => {}} onSalvo={() => {}} />);

        expect(screen.queryByLabelText("Observações")).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "+ Observação" }));

        expect(screen.getByLabelText("Observações")).toHaveAttribute(
            "placeholder",
            "Informações adicionais sobre a despesa...",
        );
    });

    it("busca a categoria sem acento", async () => {
        const user = userEvent.setup();
        render(<LancamentoModal tipo="despesa" open onOpenChange={() => {}} onSalvo={() => {}} />);

        await user.click(screen.getByRole("combobox", { name: "Categoria *" }));
        await user.type(await screen.findByPlaceholderText("Buscar categoria…"), "pecas");

        expect(await screen.findByRole("option", { name: "Peças e insumos" })).toBeInTheDocument();
        expect(screen.queryByRole("option", { name: "Aluguel" })).not.toBeInTheDocument();
    });

    it("salva uma vez só com dois cliques rápidos", async () => {
        const user = userEvent.setup();
        render(<LancamentoModal tipo="despesa" open onOpenChange={() => {}} onSalvo={() => {}} />);

        await user.type(screen.getByLabelText("Valor *"), "100");
        await user.type(screen.getByLabelText("Descrição *"), "Filtros");
        await user.click(screen.getByRole("combobox", { name: "Categoria *" }));
        await user.click(await screen.findByRole("option", { name: "Aluguel" }));
        await user.dblClick(screen.getByRole("button", { name: "Adicionar despesa" }));

        await waitFor(() => expect(chamadasDeSalvar()).toHaveLength(1));
        expect(chamadasDeSalvar()[0][0]).toBe("/api/despesaApi");
    });

    it("não deixa fechar enquanto salva", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();
        render(<LancamentoModal tipo="despesa" open onOpenChange={onOpenChange} onSalvo={() => {}} />);

        await user.type(screen.getByLabelText("Valor *"), "100");
        await user.type(screen.getByLabelText("Descrição *"), "Filtros");
        await user.click(screen.getByRole("combobox", { name: "Categoria *" }));
        await user.click(await screen.findByRole("option", { name: "Aluguel" }));
        await user.click(screen.getByRole("button", { name: "Adicionar despesa" }));

        expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Fechar" })).toBeDisabled();
        await user.keyboard("{Escape}");
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("fecha com Esc", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();
        render(<LancamentoModal tipo="despesa" open onOpenChange={onOpenChange} onSalvo={() => {}} />);

        await user.keyboard("{Escape}");

        expect(onOpenChange).toHaveBeenCalledWith(false);
    });
});
