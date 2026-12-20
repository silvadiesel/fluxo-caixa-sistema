import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Investimento } from "@/lib/types/investimento.types";
import { useFormInvestimento } from "./useFormInvestimento";

const cdb: Investimento = {
    id: 2, nome: "CDB Inter", tipo: "renda_fixa",
    valores: [{ id: 5, valor: 12500, data: "2026-12-10" }, { id: 4, valor: 11387.9, data: "2026-11-08" }],
};
const cofrinho: Investimento = { id: 1, nome: "Cofrinho Nubank", tipo: "cofrinho", valores: [{ id: 1, valor: 3240, data: "2026-12-16" }] };

const acoes = {
    criar: vi.fn(async () => true),
    editar: vi.fn(async () => true),
    excluir: vi.fn(async () => true),
    corrigirValor: vi.fn(async () => true),
    excluirValor: vi.fn(async () => true),
};

beforeEach(() => vi.clearAllMocks());

const montar = () => renderHook(() => useFormInvestimento({ investimentos: [cofrinho, cdb], acoes, hoje: "2026-12-19" })).result;

describe("useFormInvestimento", () => {
    it("should start a new investment as a piggy bank dated today", () => {
        const r = montar();
        act(() => r.current.abrirNovo());
        expect(r.current.form).toMatchObject({ modo: "novo", nome: "", tipo: "cofrinho", valor: "", data: "2026-12-19" });
    });

    it("should not send a new investment without name or value", async () => {
        const r = montar();
        act(() => r.current.abrirNovo());
        await act(async () => r.current.salvar());

        expect(acoes.criar).not.toHaveBeenCalled();
        expect(r.current.form).toMatchObject({ erroNome: "Informe o nome.", erroValor: "Informe quanto tem hoje." });
    });

    it("should send the new investment and close", async () => {
        const r = montar();
        act(() => r.current.abrirNovo());
        act(() => r.current.mudar({ nome: " CDB Inter ", tipo: "renda_fixa", valor: "8.000,00" }));
        await act(async () => r.current.salvar());

        expect(acoes.criar).toHaveBeenCalledWith({ nome: "CDB Inter", tipo: "renda_fixa", valor: 8000, data: "2026-12-19" });
        expect(r.current.form).toBeNull();
    });

    it("should close the edit without saving when nothing changed", async () => {
        const r = montar();
        act(() => r.current.abrirEdicao(2));
        await act(async () => r.current.salvar());

        expect(acoes.editar).not.toHaveBeenCalled();
        expect(r.current.form).toBeNull();
    });

    it("should send only what changed in the edit", async () => {
        const r = montar();
        act(() => r.current.abrirEdicao(2));
        act(() => r.current.mudar({ tipo: "outro" }));
        await act(async () => r.current.salvar());

        expect(acoes.editar).toHaveBeenCalledWith(2, { tipo: "outro" });
    });

    it("should correct a written value", async () => {
        const r = montar();
        act(() => r.current.abrirEdicao(2));
        act(() => r.current.abrirCorrecao(4));
        expect(r.current.form?.correcao).toMatchObject({ valorId: 4, valor: "11.387,90" });
        act(() => r.current.mudarCorrecao("11.400,00"));
        await act(async () => r.current.salvarCorrecao());

        expect(acoes.corrigirValor).toHaveBeenCalledWith(2, 4, { valor: 11400 });
        expect(r.current.form?.correcao).toBeNull();
    });

    it("should say which value takes over when the latest one is deleted", () => {
        const r = montar();
        act(() => r.current.abrirEdicao(2));
        act(() => r.current.pedirExclusaoValor(5));
        expect(r.current.exclusaoValor).toMatchObject({ valor: { id: 5 }, passaA: { id: 4, valor: 11387.9 } });

        act(() => r.current.pedirExclusaoValor(4));
        expect(r.current.exclusaoValor?.passaA).toBeNull();
    });

    it("should tell the total after deleting an investment", async () => {
        const r = montar();
        act(() => r.current.pedirExclusao(2));
        expect(r.current.exclusao).toMatchObject({ investimento: { id: 2 }, quantidade: 2, totalDepois: 3240 });

        await act(async () => {
            expect(await r.current.confirmarExclusao()).toBe(true);
        });
        expect(acoes.excluir).toHaveBeenCalledWith(2);
    });
});
