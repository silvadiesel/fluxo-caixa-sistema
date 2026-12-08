import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useCategorias } from "./useCategorias";

const resposta = (nomes: string[]) =>
    ({ ok: true, json: async () => ({ data: nomes.map((nome, i) => ({ id: i + 1, nome })) }) }) as Response;

afterEach(() => vi.unstubAllGlobals());

describe("useCategorias", () => {
    it("should ignore a response that arrives after a newer one", async () => {
        const pendentes: ((r: Response) => void)[] = [];
        vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((r) => pendentes.push(r))));
        const { result } = renderHook(() => useCategorias({ usuarioId: 1 }));
        await act(async () => pendentes[0](resposta(["Inicial"])));

        let antigo: Promise<void> = Promise.resolve();
        let novo: Promise<void> = Promise.resolve();
        act(() => {
            antigo = result.current.refetch();
            novo = result.current.refetch();
        });
        await act(async () => {
            pendentes[2](resposta(["A nova", "B nova"]));
            await novo;
        });
        await act(async () => {
            pendentes[1](resposta(["A nova", "B antiga"]));
            await antigo;
        });

        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.categorias.map((c) => c.nome)).toEqual(["A nova", "B nova"]);
    });
});
