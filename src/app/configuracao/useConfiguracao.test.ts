import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useConfiguracao } from "./useConfiguracao";

const nav = vi.hoisted(() => ({
    push: vi.fn(),
    back: vi.fn(),
    replace: vi.fn(),
    secao: null as string | null,
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: nav.push, back: nav.back, replace: nav.replace }),
    usePathname: () => "/configuracao",
    useSearchParams: () => new URLSearchParams(nav.secao ? { secao: nav.secao } : {}),
}));

beforeEach(() => {
    nav.push.mockClear();
    nav.back.mockClear();
    nav.replace.mockClear();
    nav.secao = null;
});

describe("useConfiguracao", () => {
    it("should read an invalid section as null", () => {
        nav.secao = "outra";
        const { result } = renderHook(() => useConfiguracao());
        expect(result.current.secao).toBeNull();
    });

    it("should push the section and go back through the history when it was opened here", () => {
        const { result, rerender } = renderHook(() => useConfiguracao());
        act(() => result.current.abrir("receita"));
        expect(nav.push).toHaveBeenCalledWith("/configuracao?secao=receita");
        nav.secao = "receita";
        rerender();
        act(() => result.current.voltar());
        expect(nav.back).toHaveBeenCalledTimes(1);
        expect(nav.replace).not.toHaveBeenCalled();
    });

    it("should replace the URL when the browser went back to the deep-linked section", () => {
        nav.secao = "despesa";
        const { result, rerender } = renderHook(() => useConfiguracao());
        act(() => result.current.abrir("receita"));
        nav.secao = "receita";
        rerender();
        // Voltar do navegador: a URL volta ao link direto e o hook continua montado.
        nav.secao = "despesa";
        rerender();
        act(() => result.current.voltar());
        expect(nav.replace).toHaveBeenCalledWith("/configuracao");
        expect(nav.back).not.toHaveBeenCalled();
    });

    it("should replace the URL instead of going back when entered through a deep link", () => {
        nav.secao = "seguranca";
        const { result } = renderHook(() => useConfiguracao());
        expect(result.current.secao).toBe("seguranca");
        act(() => result.current.voltar());
        expect(nav.replace).toHaveBeenCalledWith("/configuracao");
        expect(nav.back).not.toHaveBeenCalled();
    });
});
