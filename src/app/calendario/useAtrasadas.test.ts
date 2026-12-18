import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { useAtrasadas } from "./useAtrasadas";

const hoje = "2026-12-15";

const contas: ContaCalendario[] = Array.from({ length: 45 }, (_, i) => ({
    id: i + 1, tipo: "despesa", descricao: `Conta ${i + 1}`, categoria: "Geral", valor: 100,
    data: "2026-11-01", status: "pendente", observacoes: "",
}));

const resposta = (url: string) => {
    const limite = Number(new URL(url, "http://localhost").searchParams.get("limite"));
    return { ok: true, json: async () => ({ data: { contas: contas.slice(0, limite), total: contas.length } }) };
};

const fetchMock = vi.fn<(url: string) => Promise<unknown>>(async (url) => resposta(url));
const urls = () => fetchMock.mock.calls.map(([url]) => url);

beforeEach(() => {
    fetchMock.mockClear();
    vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

function montar(aberta = true) {
    return renderHook(({ versao, aberta }) => useAtrasadas(hoje, versao, aberta), {
        initialProps: { versao: 0, aberta },
    });
}

describe("useAtrasadas", () => {
    it("should only fetch while the sheet is open, 20 at a time", async () => {
        const { result, rerender } = montar(false);
        expect(fetchMock).not.toHaveBeenCalled();

        rerender({ versao: 0, aberta: true });
        await waitFor(() => expect(result.current.estado).toBe("pronto"));

        expect(urls()).toEqual([`/api/calendario/atrasadas?hoje=${hoje}&limite=20`]);
        expect(result.current.contas).toHaveLength(20);
        expect(result.current.temMais).toBe(true);
    });

    it("should load 20 more and keep the list on screen meanwhile", async () => {
        const { result } = montar();
        await waitFor(() => expect(result.current.estado).toBe("pronto"));

        act(() => result.current.verMais());
        expect(result.current.estado).toBe("carregando");
        expect(result.current.contas).toHaveLength(20);
        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(result.current.contas).toHaveLength(40);

        act(() => result.current.verMais());
        await waitFor(() => expect(result.current.contas).toHaveLength(45));
        expect(result.current.temMais).toBe(false);
    });

    it("should start again from 20 when the sheet opens again", async () => {
        const { result, rerender } = montar();
        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        act(() => result.current.verMais());
        await waitFor(() => expect(result.current.contas).toHaveLength(40));

        rerender({ versao: 0, aberta: false });
        rerender({ versao: 0, aberta: true });

        await waitFor(() => expect(urls().at(-1)).toContain("limite=20"));
    });

    it("should show only the first 20 while it reloads after opening again", async () => {
        const { result, rerender } = montar();
        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        act(() => result.current.verMais());
        await waitFor(() => expect(result.current.contas).toHaveLength(40));

        fetchMock.mockImplementationOnce(() => new Promise(() => {}));
        rerender({ versao: 0, aberta: false });
        rerender({ versao: 0, aberta: true });

        expect(result.current.contas).toHaveLength(20);
    });

    it("should show the error when the list fails after opening again", async () => {
        const { result, rerender } = montar();
        await waitFor(() => expect(result.current.estado).toBe("pronto"));

        fetchMock.mockImplementationOnce(async () => ({ ok: false, status: 500, json: async () => ({}) }));
        rerender({ versao: 0, aberta: false });
        rerender({ versao: 0, aberta: true });

        await waitFor(() => expect(result.current.estado).toBe("erro"));
    });

    it("should reload when data changes elsewhere, keeping the list on screen", async () => {
        const { result, rerender } = montar();
        await waitFor(() => expect(result.current.estado).toBe("pronto"));

        fetchMock.mockImplementationOnce(() => new Promise(() => {}));
        rerender({ versao: 1, aberta: true });

        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
        expect(result.current.estado).toBe("pronto");
        expect(result.current.contas).toHaveLength(20);
    });

    it("should show the error and try again", async () => {
        fetchMock.mockImplementationOnce(async () => ({ ok: false, status: 500, json: async () => ({}) }));
        const { result } = montar();
        await waitFor(() => expect(result.current.estado).toBe("erro"));

        act(() => result.current.tentarDeNovo());

        await waitFor(() => expect(result.current.estado).toBe("pronto"));
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });
});
