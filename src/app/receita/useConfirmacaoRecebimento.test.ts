import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useConfirmacaoRecebimento } from "./useConfirmacaoRecebimento";

function montar(onConfirmar: (data: string) => Promise<boolean>) {
    const onFechar = vi.fn();
    const { result } = renderHook(() => useConfirmacaoRecebimento({ hoje: "2026-12-15", onConfirmar, onFechar }));
    return { result, onFechar };
}

describe("useConfirmacaoRecebimento", () => {
    it("should confirm the chosen date once, even with a double click, and close after success", async () => {
        let concluir!: (ok: boolean) => void;
        const onConfirmar = vi.fn(() => new Promise<boolean>((resolve) => { concluir = resolve; }));
        const { result, onFechar } = montar(onConfirmar);

        expect(result.current.data).toBe("2026-12-15");
        act(() => result.current.setData("2026-12-12"));
        let primeiro!: Promise<void>;
        act(() => {
            primeiro = result.current.confirmar();
            void result.current.confirmar();
        });
        expect(result.current.ocupado).toBe(true);
        act(() => result.current.fechar());
        expect(onFechar).not.toHaveBeenCalled();

        await act(async () => {
            concluir(true);
            await primeiro;
        });

        expect(onConfirmar).toHaveBeenCalledOnce();
        expect(onConfirmar).toHaveBeenCalledWith("2026-12-12");
        expect(onFechar).toHaveBeenCalledOnce();
        expect(result.current.ocupado).toBe(false);
    });

    it("should stay open and allow a new attempt when confirming fails", async () => {
        const onConfirmar = vi.fn().mockResolvedValue(false);
        const { result, onFechar } = montar(onConfirmar);

        await act(() => result.current.confirmar());
        expect(onFechar).not.toHaveBeenCalled();
        expect(result.current.ocupado).toBe(false);

        await act(() => result.current.confirmar());
        expect(onConfirmar).toHaveBeenCalledTimes(2);
    });

    it("should release the button when confirming throws", async () => {
        const onConfirmar = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(true);
        const { result, onFechar } = montar(onConfirmar);

        await act(() => expect(result.current.confirmar()).rejects.toThrow("offline"));
        expect(result.current.ocupado).toBe(false);

        await act(() => result.current.confirmar());
        expect(onFechar).toHaveBeenCalledOnce();
    });
});
