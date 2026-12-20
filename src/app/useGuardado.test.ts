import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Investimento } from "@/lib/types/investimento.types";
import { useGuardado } from "./useGuardado";

const h = vi.hoisted(() => ({
    ativo: true,
    carregando: false,
    investimentos: [] as Investimento[],
    anotarValor: vi.fn(async () => true),
}));
vi.mock("@/lib/hooks/useInvestimentos", () => ({
    useInvestimentos: () => ({ ...h, erro: false, definirAtivo: vi.fn(), criar: vi.fn(), editar: vi.fn(), excluir: vi.fn(), corrigirValor: vi.fn(), excluirValor: vi.fn() }),
}));

const cofrinho: Investimento = {
    id: 1, nome: "Cofrinho Nubank", tipo: "cofrinho",
    valores: [{ id: 2, valor: 3240, data: "2026-12-16" }, { id: 1, valor: 2900, data: "2026-11-14" }],
};
const cdb: Investimento = { id: 2, nome: "CDB Inter", tipo: "renda_fixa", valores: [{ id: 4, valor: 12500, data: "2026-12-10" }, { id: 3, valor: 12000, data: "2026-11-10" }] };

beforeEach(() => {
    vi.clearAllMocks();
    h.ativo = true;
    h.carregando = false;
    h.investimentos = [cofrinho, cdb];
});

describe("useGuardado", () => {
    it("should be hidden while the area is off", () => {
        h.ativo = false;
        expect(renderHook(() => useGuardado("2026-12-19")).result.current.visivel).toBe(false);
    });

    it("should sum the current values and compare with the end of last month", () => {
        const { result } = renderHook(() => useGuardado("2026-12-19"));
        expect(result.current.resumo.total).toBe(15740);
        expect(result.current.resumo.variacaoMes).toBe(840);
        expect(result.current.resumo.mesAnterior).toBe("novembro");
    });

    it("should compare with last month, or with the previous value when there is only one investment", () => {
        expect(renderHook(() => useGuardado("2026-12-19")).result.current.resumo.destaque).toEqual({ valor: 840, desde: "novembro" });

        h.investimentos = [cofrinho];
        expect(renderHook(() => useGuardado("2026-12-19")).result.current.resumo.destaque).toEqual({ valor: 340, desde: "14/11" });
    });

    it("should open the only investment's history by itself", () => {
        h.investimentos = [cofrinho];
        expect(renderHook(() => useGuardado("2026-12-19")).result.current.painel.expandidoId).toBe(1);
    });

    it("should start the update with today's date and the current value, and send the typed value", async () => {
        const { result } = renderHook(() => useGuardado("2026-12-19"));
        act(() => result.current.painel.abrirAtualizacao(1));
        expect(result.current.painel.atualizacao).toMatchObject({ id: 1, valor: "3.240,00", data: "2026-12-19" });

        act(() => result.current.painel.mudarAtualizacao({ valor: "3.580,50" }));
        await act(async () => result.current.painel.salvarAtualizacao());

        expect(h.anotarValor).toHaveBeenCalledWith(1, { valor: 3580.5, data: "2026-12-19" });
        expect(result.current.painel.atualizacao).toBeNull();
    });

    it("should not send an update with an invalid value", async () => {
        const { result } = renderHook(() => useGuardado("2026-12-19"));
        act(() => result.current.painel.abrirAtualizacao(1));
        act(() => result.current.painel.mudarAtualizacao({ valor: "abc" }));
        await act(async () => result.current.painel.salvarAtualizacao());

        expect(h.anotarValor).not.toHaveBeenCalled();
        expect(result.current.painel.atualizacao?.erro).toBe("Informe o valor.");
    });
});
