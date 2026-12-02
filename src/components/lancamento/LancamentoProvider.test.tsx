import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Lancamento } from "@/lib/types/lancamento.types";
import { LancamentoProvider, useLancamento } from "./LancamentoProvider";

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
});
