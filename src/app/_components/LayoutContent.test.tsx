import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LayoutContent } from "./LayoutContent";

const navegacao = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({
    usePathname: () => navegacao.pathname,
    useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Larissa Silva", email: "larissa@oficina.com.br" }, logout: vi.fn() }),
}));

vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo: vi.fn() }),
}));

describe("LayoutContent", () => {
    beforeEach(() => {
        navegacao.pathname = "/receita";
    });

    it("should show the page content with the sidebar and the navigation island", () => {
        render(<LayoutContent><h1>Receitas</h1></LayoutContent>);

        expect(screen.getByRole("heading", { name: "Receitas" })).toBeVisible();
        expect(screen.getByRole("button", { name: "Sair" })).toBeInTheDocument();
        expect(screen.getByRole("navigation", { name: "Navegação principal" })).toBeInTheDocument();
    });

    it("should hide the navigation island on /configuracao and show it on /", () => {
        navegacao.pathname = "/configuracao";
        const { unmount } = render(<LayoutContent><h1>Configurações</h1></LayoutContent>);
        expect(screen.queryByRole("navigation", { name: "Navegação principal" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Novo lançamento" })).not.toBeInTheDocument();
        unmount();

        navegacao.pathname = "/";
        render(<LayoutContent><h1>Início</h1></LayoutContent>);
        expect(screen.getByRole("navigation", { name: "Navegação principal" })).toBeInTheDocument();
    });

    it("should show only the page content on the login page", () => {
        navegacao.pathname = "/login";
        render(<LayoutContent><h1>Entrar</h1></LayoutContent>);

        expect(screen.getByRole("heading", { name: "Entrar" })).toBeVisible();
        expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Sair" })).not.toBeInTheDocument();
    });
});
