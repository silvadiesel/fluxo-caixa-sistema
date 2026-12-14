import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Lancamento } from "@/lib/types/lancamento.types";
import { AppToaster } from "@/components/AppToaster";
import { LancamentoTelaCheia } from "./LancamentoTelaCheia";

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" } }),
}));

const categorias = [
    { id: 1, usuarioId: 1, natureza: "despesa", nome: "Peças e insumos", ativo: true },
    { id: 2, usuarioId: 1, natureza: "despesa", nome: "Aluguel", ativo: true },
];

const receita: Lancamento = {
    id: 7, tipo: "receita", descricao: "Revisão", categoria: "Serviços", valor: 4800,
    data: "2026-12-15", status: "pendente", observacoes: null,
};

const fetchMock = vi.fn();
let salvarPendura = false;

beforeEach(() => {
    salvarPendura = false;
    fetchMock.mockReset();
    fetchMock.mockImplementation(async (url: string) => {
        if (url.startsWith("/api/categoriaApi")) {
            return { ok: true, json: async () => ({ data: categorias }) };
        }
        if (salvarPendura) return new Promise(() => {});
        return { ok: true, json: async () => ({ data: {} }) };
    });
    vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
    cleanup();
    for (const aviso of toast.getToasts()) toast.dismiss(aviso.id);
});

function abrirTela(props: Partial<Parameters<typeof LancamentoTelaCheia>[0]> = {}) {
    return render(
        <>
            <LancamentoTelaCheia tipo="despesa" open onOpenChange={() => {}} onSalvo={() => {}} {...props} />
            <AppToaster />
        </>,
    );
}

async function escolherCategoria(user: ReturnType<typeof userEvent.setup>, nome: string) {
    await user.click(screen.getByRole("button", { name: /Categoria/ }));
    await user.click(await screen.findByRole("option", { name: nome }));
}

async function preencherObrigatorios(user: ReturnType<typeof userEvent.setup>) {
    await user.type(screen.getByLabelText("Valor *"), "300");
    await user.type(screen.getByLabelText("Descrição *"), "Filtros");
    await escolherCategoria(user, "Aluguel");
}

describe("LancamentoTelaCheia", () => {
    it("abre como nova despesa", () => {
        abrirTela();

        expect(screen.getByRole("dialog", { name: "Nova despesa" })).toBeInTheDocument();
        expect(screen.getByLabelText("Valor *")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Adicionar despesa" })).toBeInTheDocument();
    });

    it("escolhe a categoria numa folha com busca e marca a escolhida", async () => {
        const user = userEvent.setup();
        abrirTela();

        await user.click(screen.getByRole("button", { name: /Categoria/ }));
        expect(await screen.findByPlaceholderText("Buscar categoria…")).toBeInTheDocument();
        await user.click(await screen.findByRole("option", { name: "Aluguel" }));

        expect(screen.getByRole("button", { name: /Categoria/ })).toHaveTextContent("Aluguel");

        await user.click(screen.getByRole("button", { name: /Categoria/ }));
        expect(await screen.findByRole("option", { name: "Aluguel" })).toHaveAttribute(
            "aria-selected",
            "true",
        );
        expect(screen.getByRole("option", { name: "Peças e insumos" })).toHaveAttribute(
            "aria-selected",
            "false",
        );
    });

    it("abre a data numa folha com o botão Hoje", async () => {
        const user = userEvent.setup();
        abrirTela({ dataInicial: "2026-12-15" });

        expect(screen.getByRole("button", { name: /Data/ })).toHaveTextContent("15/12/2026");
        await user.click(screen.getByRole("button", { name: /Data/ }));

        expect(await screen.findByRole("button", { name: "Hoje" })).toBeInTheDocument();
    });

    it("avisa o que falta antes de parcelar", async () => {
        const user = userEvent.setup();
        abrirTela();

        await user.click(screen.getByRole("button", { name: "+ Parcelar" }));

        expect(
            screen.getByText("Preencha valor, descrição e categoria antes de parcelar"),
        ).toBeInTheDocument();
        expect(screen.queryByText("Número de parcelas")).not.toBeInTheDocument();
    });

    it("muda o número de parcelas com menos e mais, entre 1 e 60", async () => {
        const user = userEvent.setup();
        abrirTela();
        await preencherObrigatorios(user);
        await user.click(screen.getByRole("button", { name: "+ Parcelar" }));

        const menos = screen.getByRole("button", { name: "Menos uma parcela" });
        const mais = screen.getByRole("button", { name: "Mais uma parcela" });
        const numero = () => screen.getByRole("status", { name: "Número de parcelas" });

        expect(numero()).toHaveTextContent("1");
        expect(menos).toBeDisabled();

        await user.click(mais);
        await user.click(mais);
        expect(numero()).toHaveTextContent("3");
        expect(screen.getByLabelText("Valor da parcela 3")).toHaveValue("100,00");

        for (let i = 0; i < 57; i++) await user.click(mais);
        expect(numero()).toHaveTextContent("60");
        expect(mais).toBeDisabled();

        await user.click(menos);
        expect(numero()).toHaveTextContent("59");
    }, 15_000); // 60 cliques passam de 5 s com a suíte inteira rodando

    it("should confirm that the expense was added", async () => {
        const user = userEvent.setup();
        const onSalvo = vi.fn();
        abrirTela({ onSalvo });
        await preencherObrigatorios(user);

        await user.click(screen.getByRole("button", { name: "Adicionar despesa" }));

        await waitFor(() => expect(onSalvo).toHaveBeenCalled());
        expect(await screen.findByText("Despesa adicionada")).toBeInTheDocument();
    });

    it("should confirm how many installments were added", async () => {
        const user = userEvent.setup();
        abrirTela();
        await preencherObrigatorios(user);
        await user.click(screen.getByRole("button", { name: "+ Parcelar" }));
        await user.click(screen.getByRole("button", { name: "Mais uma parcela" }));
        await user.click(screen.getByRole("button", { name: "Mais uma parcela" }));

        await user.click(screen.getByRole("button", { name: "Adicionar despesa" }));

        expect(await screen.findByText("3 parcelas adicionadas")).toBeInTheDocument();
    });

    it("should keep the delete action hidden when creating an entry", () => {
        abrirTela();

        expect(screen.queryByRole("button", { name: "Excluir" })).not.toBeInTheDocument();
    });

    it("should delete the edited receipt and confirm it was deleted", async () => {
        const user = userEvent.setup();
        const onSalvo = vi.fn();
        const onOpenChange = vi.fn();
        abrirTela({ tipo: "receita", lancamento: receita, onSalvo, onOpenChange });

        await user.click(screen.getByRole("button", { name: "Excluir" }));
        const folha = within(screen.getByRole("dialog", { name: "Excluir receita?" }));
        expect(fetchMock).not.toHaveBeenCalledWith("/api/receitaApi/7", { method: "DELETE" });
        await user.click(folha.getByRole("button", { name: "Excluir" }));

        expect(fetchMock).toHaveBeenCalledWith("/api/receitaApi/7", { method: "DELETE" });
        expect(await screen.findByText("Receita excluída")).toBeVisible();
        expect(onSalvo).toHaveBeenCalledOnce();
        expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    });

    it("should keep the expense deletion open after an error and let the user retry", async () => {
        const user = userEvent.setup();
        const onSalvo = vi.fn();
        const pedido = fetchMock.getMockImplementation()!;
        fetchMock.mockImplementation((url: string) => {
            if (url === "/api/despesaApi/7") return Promise.resolve({ ok: false, status: 500 });
            return pedido(url);
        });
        abrirTela({ lancamento: { ...receita, tipo: "despesa" }, onSalvo });

        await user.click(screen.getByRole("button", { name: "Excluir" }));
        const folha = within(screen.getByRole("dialog", { name: "Excluir despesa?" }));
        const confirmar = folha.getByRole("button", { name: "Excluir" });
        await user.click(confirmar);

        expect(await screen.findByText("Não deu para excluir a despesa")).toBeVisible();
        expect(screen.getByText("Ela continua na lista.")).toBeVisible();
        expect(confirmar).toBeEnabled();
        expect(onSalvo).not.toHaveBeenCalled();

        fetchMock.mockImplementation(pedido);
        await user.click(confirmar);
        expect(await screen.findByText("Despesa excluída")).toBeVisible();
        expect(onSalvo).toHaveBeenCalledOnce();
    });

    it("não deixa fechar enquanto salva", async () => {
        salvarPendura = true;
        const user = userEvent.setup();
        const onOpenChange = vi.fn();
        abrirTela({ onOpenChange });
        await preencherObrigatorios(user);

        await user.click(screen.getByRole("button", { name: "Adicionar despesa" }));

        const tela = screen.getByRole("dialog", { name: "Nova despesa" });
        expect(within(tela).getByRole("button", { name: "Fechar" })).toBeDisabled();
        expect(within(tela).getByRole("button", { name: "Cancelar" })).toBeDisabled();
        await user.keyboard("{Escape}");
        expect(onOpenChange).not.toHaveBeenCalled();
    });
});
