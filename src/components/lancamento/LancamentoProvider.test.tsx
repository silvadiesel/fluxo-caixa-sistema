import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Lancamento } from "@/lib/types/lancamento.types";
import { definirTelaLarga } from "../../../vitest.setup";
import { useLancamento } from "@/lib/hooks/useLancamento";
import { LancamentoProvider } from "./LancamentoProvider";

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" } }),
}));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const base: Omit<Lancamento, "id" | "descricao"> = {
    tipo: "despesa",
    categoria: "Aluguel",
    valor: 100,
    data: "2026-12-02",
    status: "pendente",
    observacoes: null,
};

let api: ReturnType<typeof useLancamento>;
function Captura() {
    api = useLancamento();
    return null;
}

beforeEach(() => {
    vi.stubGlobal(
        "fetch",
        vi.fn(async () => ({ ok: true, json: async () => ({ data: [] }) })),
    );
});

describe("LancamentoProvider", () => {
    it("cada pedido começa com os campos dele, mesmo com o modal ainda montado", () => {
        render(
            <LancamentoProvider>
                <Captura />
            </LancamentoProvider>,
        );

        act(() => api.abrirEdicao({ ...base, id: 1, descricao: "Despesa A" }));
        expect(screen.getByLabelText("Descrição *")).toHaveValue("Despesa A");

        act(() => api.abrirEdicao({ ...base, id: 2, descricao: "Despesa B" }));
        expect(screen.getByLabelText("Descrição *")).toHaveValue("Despesa B");

        act(() => api.abrirNovo("receita"));
        expect(screen.getByLabelText("Descrição *")).toHaveValue("");
    });

    it("abre um lançamento novo preenchido com o modelo", () => {
        render(
            <LancamentoProvider>
                <Captura />
            </LancamentoProvider>,
        );

        act(() => api.abrirNovo("despesa", "2026-12-05", { descricao: "Contador", categoria: "Contador", valor: 800 }));
        expect(screen.getByLabelText("Descrição *")).toHaveValue("Contador");
    });

    it("mudar a largura com o formulário aberto não troca de versão nem perde o digitado", async () => {
        const user = userEvent.setup();
        render(
            <LancamentoProvider>
                <Captura />
            </LancamentoProvider>,
        );

        act(() => api.abrirNovo("despesa"));
        await user.type(screen.getByLabelText("Descrição *"), "Filtros");
        act(() => definirTelaLarga(false));

        expect(screen.getByRole("combobox", { name: "Categoria *" })).toBeInTheDocument();
        expect(screen.getByLabelText("Descrição *")).toHaveValue("Filtros");
    });

    it("abaixo de 1024px abre a tela cheia, não o modal", () => {
        definirTelaLarga(false);
        render(
            <LancamentoProvider>
                <Captura />
            </LancamentoProvider>,
        );

        act(() => api.abrirNovo("despesa"));

        expect(screen.getByRole("dialog", { name: "Nova despesa" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Categoria/ })).toHaveTextContent(
            "Escolher categoria",
        );
        expect(screen.queryByRole("combobox", { name: "Categoria *" })).not.toBeInTheDocument();
    });
});
