import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ResultadoBusca } from "@/lib/types/busca.types";
import type { ItemResumo } from "@/lib/types/resumo.types";
import { BuscaProvider } from "./BuscaProvider";

const mocks = vi.hoisted(() => ({ push: vi.fn(), abrirNovo: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo: mocks.abrirNovo, abrirEdicao: vi.fn(), versao: 0 }),
}));
vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" } }),
}));

const item = (dados: Partial<ItemResumo> & Pick<ItemResumo, "id" | "descricao">): ItemResumo => ({
    tipo: "despesa",
    categoria: "Contas fixas",
    valor: 100,
    data: "2026-12-14",
    status: "pendente",
    ...dados,
});

const nada: ResultadoBusca = {
    despesas: { itens: [], total: 0 },
    receitas: { itens: [], total: 0 },
    ultimos: [],
};

const respostas: Record<string, ResultadoBusca> = {
    // A contagem da API ignora canceladas; os itens ainda as mostram.
    seguro: {
        despesas: { itens: [item({ id: 9, descricao: "Seguro do caminhão", status: "cancelado" })], total: 0 },
        receitas: { itens: [], total: 0 },
        ultimos: [],
    },
    "": { ...nada, ultimos: [item({ id: 9, descricao: "Energia elétrica" })] },
    internet: { ...nada, despesas: { itens: [item({ id: 1, descricao: "Internet", valor: 189.9 })], total: 1 } },
    pecas: {
        ...nada,
        despesas: { itens: [item({ id: 2, descricao: "Peças do motor", categoria: "Peças e insumos" })], total: 1 },
    },
    re: {
        ...nada,
        despesas: {
            itens: [item({ id: 3, descricao: "Aluguel do galpão" }), item({ id: 4, descricao: "Retífica" })],
            total: 2,
        },
        receitas: { itens: [item({ id: 5, tipo: "receita", descricao: "Revisão" })], total: 1 },
    },
    bosch: {
        ...nada,
        despesas: { itens: [item({ id: 6, descricao: "Fornecedor Bosch" })], total: 1 },
    },
};

beforeEach(() => {
    mocks.push.mockClear();
    mocks.abrirNovo.mockClear();
    vi.stubGlobal(
        "fetch",
        vi.fn(async (url: string) => {
            const q = new URL(url, "http://localhost").searchParams.get("q") ?? "";
            return { ok: true, json: async () => ({ data: respostas[q] ?? nada }) };
        }),
    );
});

async function abrirBusca() {
    const user = userEvent.setup();
    render(
        <BuscaProvider>
            <p>tela</p>
        </BuscaProvider>,
    );
    await user.keyboard("{Control>}k{/Control}");
    return user;
}

const campo = () => screen.getByPlaceholderText("Buscar receitas, despesas, páginas e ações…");

describe("BuscaDialog", () => {
    it("should open with Ctrl+K", async () => {
        await abrirBusca();
        expect(screen.getByRole("dialog")).toBeInTheDocument();
        expect(campo()).toHaveFocus();
    });

    it("should not open over another open dialog", async () => {
        const user = userEvent.setup();
        render(
            <BuscaProvider>
                <div role="dialog" data-state="open">
                    outro
                </div>
            </BuscaProvider>,
        );
        await user.keyboard("{Control>}k{/Control}");
        expect(screen.queryByPlaceholderText("Buscar receitas, despesas, páginas e ações…")).toBeNull();
    });

    it("should leave Ctrl+K to the page when another dialog is open", () => {
        render(
            <BuscaProvider>
                <div role="dialog" data-state="open">
                    outro
                </div>
            </BuscaProvider>,
        );
        const naoCancelado = fireEvent.keyDown(window, { key: "k", ctrlKey: true });
        expect(naoCancelado).toBe(true);
    });

    it("should ignore Ctrl+Shift+K and Ctrl+Alt+K", () => {
        render(
            <BuscaProvider>
                <p>tela</p>
            </BuscaProvider>,
        );
        expect(fireEvent.keyDown(window, { key: "K", ctrlKey: true, shiftKey: true })).toBe(true);
        expect(fireEvent.keyDown(window, { key: "k", ctrlKey: true, altKey: true })).toBe(true);
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("should limit the field to 200 characters", async () => {
        await abrirBusca();
        expect(campo()).toHaveAttribute("maxLength", "200");
    });

    it("should show the latest entries, pages and actions when empty", async () => {
        await abrirBusca();
        expect(await screen.findByText("Últimos lançamentos")).toBeInTheDocument();
        expect(screen.getByRole("option", { name: /Energia elétrica/ })).toBeInTheDocument();
        expect(screen.getByText("Ir para")).toBeInTheDocument();
        expect(screen.getByText("Ações")).toBeInTheDocument();
        expect(screen.getByRole("option", { name: /Nova receita/ })).toBeInTheDocument();
    });

    it("should show the groups in order with counts", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "re");
        await screen.findByText("Despesas · 2");

        const titulos = screen
            .getAllByText(/^(Despesas · 2|Receitas · 1|Ir para|Ações)$/)
            .map((el) => el.textContent);
        expect(titulos).toEqual(["Despesas · 2", "Receitas · 1", "Ir para", "Ações"]);
    });

    it("should highlight Peças when searching pecas", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "pecas");
        const opcao = await screen.findByRole("option", { name: /Peças do motor/ });
        expect(within(opcao).getByText("Peças", { selector: "mark" })).toBeInTheDocument();
    });

    it("should open the filtered list of the entry on Enter", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "internet");
        await screen.findByRole("option", { name: /Internet/ });
        await user.keyboard("{Enter}");
        expect(mocks.push).toHaveBeenCalledWith("/despesa?mes=12&ano=2026&texto=Internet");
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("should ignore Enter on an entry of the previous term while the new one loads", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "internet");
        await screen.findByRole("option", { name: /Internet/ });
        await user.type(campo(), "x");
        await user.keyboard("{Enter}");
        expect(mocks.push).not.toHaveBeenCalled();
    });

    it("should select the first entry again when the results arrive above the pages", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "re");
        await screen.findByText("Despesas · 2");
        await user.keyboard("{Enter}");
        expect(mocks.push).toHaveBeenCalledWith("/despesa?mes=12&ano=2026&texto=Aluguel+do+galp%C3%A3o");
    });

    it("should navigate with the arrow keys", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "internet");
        await screen.findByRole("option", { name: /Internet/ });
        await user.keyboard("{ArrowDown}{Enter}");
        expect(mocks.push).toHaveBeenCalledWith("/despesa?mes=todos&ano=" + new Date().getFullYear() + "&texto=internet");
    });

    it("should open every expense with the term from Ver todas", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "bosch");
        await user.click(await screen.findByRole("option", { name: /Ver todas as despesas com “bosch”/ }));
        expect(mocks.push).toHaveBeenCalledWith(`/despesa?mes=todos&ano=${new Date().getFullYear()}&texto=bosch`);
    });

    it("should list the entries and Ver todas when every match is cancelled", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "seguro");
        expect(await screen.findByRole("option", { name: /Seguro do caminhão/ })).toBeInTheDocument();
        expect(screen.getByRole("option", { name: /Ver todas as despesas com “seguro”/ })).toBeInTheDocument();
    });

    it("should open the new income form from Nova receita", async () => {
        const user = await abrirBusca();
        await user.click(screen.getByRole("option", { name: /Nova receita/ }));
        expect(mocks.abrirNovo).toHaveBeenCalledWith("receita");
    });

    it("should go to the report from Gerar relatório em PDF", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "pdf");
        await user.click(await screen.findByRole("option", { name: /Gerar relatório em PDF/ }));
        expect(mocks.push).toHaveBeenCalledWith("/relatorio");
    });

    it("should say nothing was found", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "xyz");
        expect(await screen.findByText("Nada encontrado para «xyz».")).toBeInTheDocument();
    });

    it("should close with Esc", async () => {
        const user = await abrirBusca();
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("dialog")).toBeNull();
    });
});
