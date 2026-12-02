import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { definirTelaLarga } from "../../../vitest.setup";
import { useTelaLarga } from "./useTelaLarga";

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
