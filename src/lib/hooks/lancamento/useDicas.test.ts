import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getQueryClient } from "@/lib/config/queryClient";
import type { DicasResposta } from "@/lib/types/dicas.types";
import { useDicas } from "./useDicas";

const abrirNovo = vi.fn();
vi.mock("@/lib/hooks/useLancamento", () => ({ useLancamento: () => ({ abrirNovo }) }));

const resposta: DicasResposta = {
    mes: "2026-12",
    dicas: [{ tipo: "maior", descricao: "Folha de pagamento", valor: 18600, data: "2026-12-10" }],
};

beforeEach(() => {
    getQueryClient().clear();
    abrirNovo.mockReset();
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ data: resposta }) })));
});

afterEach(() => vi.unstubAllGlobals());

function montar() {
    const setPeriodo = vi.fn();
    const setFiltroCategoria = vi.fn();
    const hook = renderHook(() => useDicas("despesa", { usuarioId: 1, hoje: "2026-12-14", setPeriodo, setFiltroCategoria }));
    return { ...hook, setPeriodo, setFiltroCategoria };
}

describe("useDicas", () => {
    it("should load the tips of the current month", async () => {
        const { result } = montar();

        await waitFor(() => expect(result.current.lista).toEqual(resposta.dicas));
        expect(result.current.nomeDoMes).toBe("dezembro");
        expect(fetch).toHaveBeenCalledWith("/api/despesaApi/dicas?hoje=2026-12-14", expect.anything());
    });

    it("should open the period of today filtered by the category", () => {
        const { result, setPeriodo, setFiltroCategoria } = montar();

        result.current.verCategoria("Peças");

        expect(setPeriodo).toHaveBeenCalledWith({ de: "2026-12", ate: "2026-12" });
        expect(setFiltroCategoria).toHaveBeenCalledWith("Peças");
    });

    it("should open a new entry from the model", () => {
        const { result } = montar();
        const modelo = { descricao: "Contador", categoria: "Contador", valor: 800 };

        result.current.lancar({ modelo, data: "2026-12-05" });

        expect(abrirNovo).toHaveBeenCalledWith("despesa", "2026-12-05", modelo);
    });
});
