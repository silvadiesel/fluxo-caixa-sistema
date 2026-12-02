import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Sidebar } from "./sidebar";

const navegacao = vi.hoisted(() => ({ pathname: "/", push: vi.fn() }));

vi.mock("next/navigation", () => ({
    usePathname: () => navegacao.pathname,
    useRouter: () => ({ push: navegacao.push }),
}));

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({
        user: { id: 1, nome: "Larissa Silva", email: "larissa@oficina.com.br" },
        logout: vi.fn(),
    }),
}));

describe("Sidebar", () => {
    beforeEach(() => {
        navegacao.pathname = "/";
    });

    it("marca o link da página atual com aria-current", () => {
        navegacao.pathname = "/receita";
        render(<Sidebar />);

        expect(screen.getByRole("link", { name: "Receitas" })).toHaveAttribute(
            "aria-current",
            "page",
        );
        expect(screen.getByRole("link", { name: "Início" })).not.toHaveAttribute("aria-current");
    });

    it("mostra os itens do menu sem o antigo Dashboard", () => {
        render(<Sidebar />);

        for (const nome of ["Início", "Receitas", "Despesas", "Relatórios", "Calendário"]) {
            expect(screen.getByRole("link", { name: nome })).toBeInTheDocument();
        }
        expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
    });

    it("leva Configurações para /configuracao", () => {
        render(<Sidebar />);

        expect(screen.getByRole("link", { name: /Configurações/ })).toHaveAttribute(
            "href",
            "/configuracao",
        );
    });

    it("abre a confirmação de saída ao clicar em Sair", async () => {
        render(<Sidebar />);

        await userEvent.click(screen.getByRole("button", { name: "Sair" }));

        expect(screen.getByRole("dialog", { name: "Sair da conta?" })).toBeInTheDocument();
    });
});
