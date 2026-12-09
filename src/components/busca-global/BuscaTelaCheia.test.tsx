import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useBusca } from "@/lib/hooks/useBusca";
import type { ResultadoBusca } from "@/lib/types/busca.types";
import type { ItemResumo } from "@/lib/types/resumo.types";
import { definirTelaLarga } from "../../../vitest.setup";
import { BuscaProvider } from "./BuscaProvider";

const mocks = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo: vi.fn(), abrirEdicao: vi.fn(), versao: 0 }),
}));
vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" } }),
}));

const item = (dados: Partial<ItemResumo> & Pick<ItemResumo, "id" | "descricao">): ItemResumo => ({
    tipo: "despesa",
    categoria: "Peças e insumos",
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
    re: {
        ...nada,
        despesas: {
            itens: [item({ id: 3, descricao: "Aluguel do galpão" }), item({ id: 4, descricao: "Retífica" })],
            total: 7,
        },
        receitas: {
            itens: [item({ id: 5, tipo: "receita", descricao: "Revisão", categoria: "Serviços", status: "pago" })],
            total: 1,
        },
    },
    bosch: {
        ...nada,
        despesas: {
            itens: [item({ id: 6, descricao: "Fornecedor Bosch", valor: 2870, data: "2026-11-05" })],
            total: 1,
        },
    },
};

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 15, 10, 0));
    mocks.push.mockClear();
    vi.stubGlobal(
        "fetch",
        vi.fn(async (url: string) => {
            const q = new URL(url, "http://localhost").searchParams.get("q") ?? "";
            return { ok: true, json: async () => ({ data: respostas[q] ?? nada }) };
        }),
    );
});

afterEach(() => {
    vi.useRealTimers();
});

function Lupa() {
    const { abrir } = useBusca();
    return (
        <button type="button" onClick={abrir}>
            Lupa
        </button>
    );
}

async function abrirBusca({ larga = false } = {}) {
    definirTelaLarga(larga);
    const user = userEvent.setup();
    render(
        <BuscaProvider>
            <Lupa />
        </BuscaProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Lupa" }));
    return user;
}

const campo = () => screen.getByPlaceholderText("Buscar em tudo…");

describe("BuscaTelaCheia", () => {
    it("should open full screen with Voltar and the named field focused on narrow screens", async () => {
        await abrirBusca();
        expect(screen.getByRole("dialog")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Voltar" })).toBeInTheDocument();
        expect(campo()).toHaveFocus();
        expect(campo()).toHaveAttribute("maxLength", "200");
        expect(screen.getByRole("textbox", { name: "Buscar em tudo" })).toBe(campo());
        expect(screen.queryByPlaceholderText("Buscar receitas, despesas, páginas e ações…")).toBeNull();
    });

    it("should keep the dialog on wide screens", async () => {
        await abrirBusca({ larga: true });
        expect(screen.getByPlaceholderText("Buscar receitas, despesas, páginas e ações…")).toHaveFocus();
        expect(screen.queryByRole("button", { name: "Voltar" })).toBeNull();
    });

    it("should keep the full screen and the typed term when the screen widens while open", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "bosch");
        act(() => definirTelaLarga(true));
        expect(campo()).toHaveValue("bosch");
    });

    it("should show quick searches and the five mobile screens before typing", async () => {
        await abrirBusca();
        expect(screen.getByText("Buscas rápidas")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Vencidas" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Pendentes" })).toBeInTheDocument();
        expect(screen.getByText("Ir para")).toBeInTheDocument();
        const telas = screen.getAllByRole("button", {
            name: /^(Início|Lançamentos|Agenda|Relatórios|Configurações)$/,
        });
        expect(telas.map((t) => t.textContent)).toEqual([
            "Início",
            "Lançamentos",
            "Agenda",
            "Relatórios",
            "Configurações",
        ]);
    });

    it("should open the overdue expenses list from Vencidas", async () => {
        const user = await abrirBusca();
        await user.click(screen.getByRole("button", { name: "Vencidas" }));
        expect(mocks.push).toHaveBeenCalledWith("/despesa?atrasadas=1");
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("should open every pending expense from Pendentes", async () => {
        const user = await abrirBusca();
        await user.click(screen.getByRole("button", { name: "Pendentes" }));
        expect(mocks.push).toHaveBeenCalledWith("/despesa?mes=todos&status=pendente");
    });

    it.each([
        ["Lançamentos", "/despesa"],
        ["Agenda", "/calendario"],
        ["Configurações", "/configuracao"],
    ])("should open %s from Ir para", async (nome, rota) => {
        const user = await abrirBusca();
        await user.click(screen.getByRole("button", { name: nome }));
        expect(mocks.push).toHaveBeenCalledWith(rota);
    });

    it("should show Telas, Despesas and Receitas with counts while typing", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "re");
        await screen.findByText("Despesas · 7");
        const titulos = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
        expect(titulos).toEqual(["Telas", "Despesas · 7", "Receitas · 1"]);
        expect(screen.getByRole("button", { name: /^Relatórios$/ })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /^Receitas$/ })).toBeNull();
        expect(screen.queryByText("Buscas rápidas")).toBeNull();
    });

    it("should list the entries and Ver todas when every match is cancelled", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "seguro");
        expect(await screen.findByRole("button", { name: /Seguro do caminhão/ })).toBeInTheDocument();
        expect(screen.getByRole("heading", { level: 3, name: "Despesas · 0" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Ver todas/ })).toBeInTheDocument();
    });

    it("should find Lançamentos and Agenda by their mobile names", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "lanc");
        expect(await screen.findByRole("button", { name: /^Lançamentos$/ })).toBeInTheDocument();
        await user.clear(campo());
        await user.type(campo(), "agenda");
        expect(await screen.findByRole("button", { name: /^Agenda$/ })).toBeInTheDocument();
    });

    it("should show the entry with its details, value and highlighted term", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "bosch");
        const linha = await screen.findByRole("button", { name: /Fornecedor Bosch/ });
        expect(within(linha).getByText("Bosch").tagName).toBe("MARK");
        expect(linha).toHaveTextContent("05 nov · Peças e insumos · pendente");
        expect(linha).toHaveTextContent("− R$ 2.870,00");
    });

    it("should open the filtered list of the tapped entry and close", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "bosch");
        await user.click(await screen.findByRole("button", { name: /Fornecedor Bosch/ }));
        expect(mocks.push).toHaveBeenCalledWith("/despesa?mes=11&ano=2026&texto=Fornecedor+Bosch");
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("should open every expense with the term from Ver todas", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "re");
        await user.click(await screen.findByRole("button", { name: /Ver todas as despesas com “re”/ }));
        expect(mocks.push).toHaveBeenCalledWith("/despesa?mes=todos&ano=2026&texto=re");
    });

    it("should say nothing was found", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "xyz");
        expect(await screen.findByText("Nada encontrado para «xyz».")).toBeInTheDocument();
    });

    it("should say the search failed when the request fails", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async () => {
                throw new TypeError("Failed to fetch");
            }),
        );
        const user = await abrirBusca();
        await user.type(campo(), "bosch");
        expect(await screen.findByText("Não foi possível buscar agora.")).toBeInTheDocument();
    });

    it("should clear the field with ✕ and keep the focus there", async () => {
        const user = await abrirBusca();
        expect(screen.queryByRole("button", { name: "Limpar busca" })).toBeNull();
        await user.type(campo(), "bosch");
        await user.click(screen.getByRole("button", { name: "Limpar busca" }));
        expect(campo()).toHaveValue("");
        expect(campo()).toHaveFocus();
        expect(screen.getByText("Buscas rápidas")).toBeInTheDocument();
    });

    it("should close with Voltar and open empty again", async () => {
        const user = await abrirBusca();
        await user.type(campo(), "bosch");
        await user.click(screen.getByRole("button", { name: "Voltar" }));
        expect(screen.queryByRole("dialog")).toBeNull();
        await user.click(screen.getByRole("button", { name: "Lupa" }));
        expect(campo()).toHaveValue("");
    });
});
