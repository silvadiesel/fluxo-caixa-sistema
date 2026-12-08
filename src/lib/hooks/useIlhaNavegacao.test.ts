import { act, renderHook } from "@testing-library/react";
import type { MouseEvent } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useIlhaNavegacao } from "./useIlhaNavegacao";

const navegacao = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({
    usePathname: () => navegacao.pathname,
}));

const toque = (extra: Partial<MouseEvent> = {}) => ({ button: 0, ...extra }) as MouseEvent;
const ativos = (itens: { nome: string; ativo: boolean }[]) => itens.filter((i) => i.ativo).map((i) => i.nome);

beforeEach(() => {
    navegacao.pathname = "/";
});

describe("useIlhaNavegacao", () => {
    it("should list the four destinations without Configurações", () => {
        const { result } = renderHook(() => useIlhaNavegacao());

        expect(result.current.itens.map((i) => i.nome)).toEqual(["Início", "Lançamentos", "Agenda", "Relatórios"]);
        expect(ativos(result.current.itens)).toEqual(["Início"]);
    });

    it("should mark the tapped item at once, before the route changes", () => {
        const { result } = renderHook(() => useIlhaNavegacao());

        act(() => result.current.escolher("/calendario", toque()));

        expect(ativos(result.current.itens)).toEqual(["Agenda"]);
    });

    it("should follow the route once it changes", () => {
        const { result, rerender } = renderHook(() => useIlhaNavegacao());
        act(() => result.current.escolher("/calendario", toque()));

        navegacao.pathname = "/receita";
        rerender();

        expect(ativos(result.current.itens)).toEqual(["Lançamentos"]);
    });

    it("should keep the current item when the link opens in another tab", () => {
        const { result } = renderHook(() => useIlhaNavegacao());

        act(() => result.current.escolher("/calendario", toque({ ctrlKey: true })));
        act(() => result.current.escolher("/relatorio", toque({ button: 1 })));

        expect(ativos(result.current.itens)).toEqual(["Início"]);
    });
});
