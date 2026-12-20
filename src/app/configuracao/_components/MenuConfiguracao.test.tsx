import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MenuConfiguracao } from "./MenuConfiguracao";

describe("MenuConfiguracao", () => {
    it("should mark only the open section as current", () => {
        render(<MenuConfiguracao secao="receita" quantidades={{}} onAbrir={vi.fn()} />);

        expect(screen.getByRole("button", { name: "Receitas" })).toHaveAttribute("aria-current", "page");
        expect(screen.getByRole("button", { name: "Despesas" })).not.toHaveAttribute("aria-current");
        expect(screen.getByRole("button", { name: "Segurança" })).not.toHaveAttribute("aria-current");
    });

    it("should show the category counts in the button names", () => {
        render(<MenuConfiguracao secao="despesa" quantidades={{ despesa: 14, receita: 6 }} onAbrir={vi.fn()} />);

        expect(screen.getByRole("button", { name: "Despesas 14" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Receitas 6" })).toBeInTheDocument();
    });

    it("should not show counts while they are unknown", () => {
        render(<MenuConfiguracao secao="despesa" quantidades={{}} onAbrir={vi.fn()} />);

        expect(screen.getByRole("button", { name: "Despesas" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Receitas" })).toBeInTheDocument();
    });

    it("should say whether investments are on next to their item", () => {
        const { rerender } = render(<MenuConfiguracao secao="despesa" quantidades={{}} investimentosAtivo onAbrir={vi.fn()} />);
        expect(screen.getByRole("button", { name: "Investimentos Ligado" })).toBeInTheDocument();

        rerender(<MenuConfiguracao secao="despesa" quantidades={{}} investimentosAtivo={false} onAbrir={vi.fn()} />);
        expect(screen.getByRole("button", { name: "Investimentos Desligado" })).toBeInTheDocument();
    });

    it("should open the investments section", async () => {
        const onAbrir = vi.fn();
        render(<MenuConfiguracao secao="despesa" quantidades={{}} onAbrir={onAbrir} />);

        await userEvent.click(screen.getByRole("button", { name: "Investimentos" }));
        expect(onAbrir).toHaveBeenLastCalledWith("investimentos");
    });

    it("should open the clicked section", async () => {
        const onAbrir = vi.fn();
        render(<MenuConfiguracao secao="despesa" quantidades={{}} onAbrir={onAbrir} />);

        await userEvent.click(screen.getByRole("button", { name: "Segurança" }));
        expect(onAbrir).toHaveBeenLastCalledWith("seguranca");
        await userEvent.click(screen.getByRole("button", { name: "Receitas" }));
        expect(onAbrir).toHaveBeenLastCalledWith("receita");
    });
});
