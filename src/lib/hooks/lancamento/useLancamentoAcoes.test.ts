import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/AppToaster";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";

import { useLancamentoAcoes } from "./useLancamentoAcoes";

const conta: ItemLista = {
    id: 1, descricao: "Conta de luz", categoria: "Energia", valor: 300,
    status: "pendente", data: "2026-12-10", observacoes: "Conferir recibo",
};

function montar(tipo: TipoLancamento, status: number) {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status }));
    vi.stubGlobal("fetch", fetchMock);
    render(createElement(AppToaster));
    const { result } = renderHook(() => useLancamentoAcoes(tipo, vi.fn()));
    return { result, fetchMock };
}

afterEach(() => vi.unstubAllGlobals());

describe("receipt notices", () => {
    it("should update only status and date when receiving and restore both when undoing", async () => {
        const receita = {
            id: 1, descricao: "Revisão", categoria: "Serviços", valor: 4800,
            status: "pendente" as const, data: "2026-12-10", observacoes: "Conferir recibo",
        };
        const { result, fetchMock } = montar("receita", 204);

        await act(async () => {
            expect(await result.current.baixar(receita, "2026-12-12")).toBe(true);
        });
        expect(await screen.findByRole("status")).toHaveTextContent("Revisão marcada como recebida");
        await userEvent.click(screen.getByRole("button", { name: "Desfazer" }));
        expect(await screen.findByText("A receita voltou para Pendente")).toBeVisible();

        const patches = fetchMock.mock.calls.map(([url, init]) => ({
            url, metodo: init?.method, corpo: JSON.parse(String(init?.body)),
        }));
        expect(patches).toEqual([
            { url: "/api/receitaApi/1", metodo: "PATCH", corpo: { status: "pago", data: "2026-12-12" } },
            { url: "/api/receitaApi/1", metodo: "PATCH", corpo: { status: "pendente", data: "2026-12-10" } },
        ]);
    });
});

describe("expense notices", () => {
    it("should show that the expense was paid", async () => {
        const { result } = montar("despesa", 204);
        await act(async () => { await result.current.baixar(conta, "2026-12-15"); });
        expect(await screen.findByText("Conta de luz marcada como paga")).toBeVisible();
    });

    it("should show that the expense was deleted", async () => {
        const { result } = montar("despesa", 204);
        await act(async () => { await result.current.excluir(conta); });
        expect(await screen.findByText("Despesa excluída")).toBeVisible();
    });

    it("should explain that the expense is still pending when payment fails", async () => {
        const { result } = montar("despesa", 500);
        await act(async () => { await result.current.baixar(conta, "2026-12-15"); });
        expect(await screen.findByText("Não deu para marcar como paga")).toBeVisible();
        expect(screen.getByText("A despesa continua pendente.")).toBeVisible();
    });
});
