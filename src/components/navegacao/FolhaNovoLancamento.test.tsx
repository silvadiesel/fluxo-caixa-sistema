import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FolhaNovoLancamento } from "./FolhaNovoLancamento";

const abrirNovo = vi.hoisted(() => vi.fn());

vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo }),
}));

function renderizar(dataInicial?: string) {
    const onOpenChange = vi.fn();
    render(<FolhaNovoLancamento open onOpenChange={onOpenChange} dataInicial={dataInicial} />);
    return { onOpenChange };
}

describe("FolhaNovoLancamento", () => {
    beforeEach(() => abrirNovo.mockClear());

    it("should open a new receita on the given date and close the sheet", async () => {
        const { onOpenChange } = renderizar("2026-12-17");

        await userEvent.click(screen.getByRole("button", { name: /Nova receita/ }));

        expect(abrirNovo).toHaveBeenCalledWith("receita", "2026-12-17");
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("should open a new despesa on the given date and close the sheet", async () => {
        const { onOpenChange } = renderizar("2026-12-20");

        await userEvent.click(screen.getByRole("button", { name: /Nova despesa/ }));

        expect(abrirNovo).toHaveBeenCalledWith("despesa", "2026-12-20");
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("should open a new entry without a date when none is given", async () => {
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: /Nova despesa/ }));

        expect(abrirNovo).toHaveBeenCalledWith("despesa", undefined);
    });
});
