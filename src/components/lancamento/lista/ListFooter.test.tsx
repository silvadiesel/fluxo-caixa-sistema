import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ListFooter } from "./ListFooter";

function montar(pagina: number, totalPaginas: number, quantidade = 23) {
    const onPaginaChange = vi.fn();
    render(<ListFooter rotulo="Paginação das receitas" nomes={["receita encontrada", "receitas encontradas"]} encontradas={{ quantidade, valor: 4800 }} pagina={pagina} totalPaginas={totalPaginas} onPaginaChange={onPaginaChange} />);
    return { user: userEvent.setup(), onPaginaChange };
}

describe("ListFooter", () => {
    it("should show how many receipts were found, their total and the current page", () => {
        montar(2, 3);

        expect(screen.getByText("23 receitas encontradas · R$ 4.800,00")).toBeVisible();
        expect(screen.getByText("Página 2 de 3")).toBeVisible();
    });

    it("should use the singular for one receipt", () => {
        montar(1, 1, 1);
        expect(screen.getByText("1 receita encontrada · R$ 4.800,00")).toBeVisible();
    });

    it("should go to the previous and next pages", async () => {
        const { user, onPaginaChange } = montar(2, 3);

        await user.click(screen.getByRole("button", { name: "Anterior" }));
        await user.click(screen.getByRole("button", { name: "Próxima" }));
        expect(onPaginaChange.mock.calls).toEqual([[1], [3]]);
    });

    it("should disable the buttons at the first and last pages", () => {
        montar(1, 1);

        expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Próxima" })).toBeDisabled();
    });
});
