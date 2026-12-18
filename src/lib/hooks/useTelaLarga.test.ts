import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { definirTelaLarga } from "../../../vitest.setup";
import { useTelaLarga, useTelaTablet } from "./useTelaLarga";

describe("useTelaLarga", () => {
    it("acompanha a largura da tela", () => {
        definirTelaLarga(true);
        const { result } = renderHook(() => useTelaLarga());
        expect(result.current).toBe(true);

        act(() => definirTelaLarga(false));
        expect(result.current).toBe(false);

        act(() => definirTelaLarga(true));
        expect(result.current).toBe(true);
    });

    it("começa falso em tela estreita", () => {
        definirTelaLarga(false);
        const { result } = renderHook(() => useTelaLarga());
        expect(result.current).toBe(false);
    });
});

describe("useTelaTablet", () => {
    afterEach(() => vi.restoreAllMocks());

    it("responde à largura de tablet, de 768px para cima", () => {
        vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
            matches: query === "(min-width: 768px)", media: query, onchange: null,
            addEventListener: () => {}, removeEventListener: () => {},
            addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
        }));

        expect(renderHook(() => useTelaTablet()).result.current).toBe(true);
        expect(renderHook(() => useTelaLarga()).result.current).toBe(false);
    });
});
