import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { IlhaNavegacao } from "./IlhaNavegacao";

const navegacao = vi.hoisted(() => ({ pathname: "/" }));
const abrirNovo = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
    usePathname: () => navegacao.pathname,
}));

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" } }),
}));

vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo }),
}));

const prefetchTela = vi.hoisted(() => vi.fn());
vi.mock("@/lib/utils/consultas", () => ({ prefetchTela }));

describe("IlhaNavegacao", () => {
    beforeEach(() => {
        navegacao.pathname = "/";
        abrirNovo.mockClear();
    });

    it("should show the four destinations", () => {
        render(<IlhaNavegacao />);

        const destinos = {
            Início: "/",
            Lançamentos: "/despesa",
            Agenda: "/calendario",
            Relatórios: "/relatorio",
        };
        for (const [nome, href] of Object.entries(destinos)) {
            expect(screen.getByRole("link", { name: nome })).toHaveAttribute("href", href);
        }
    });

    it.each(["/receita", "/despesa"])("should mark Lançamentos as current on %s", (pathname) => {
        navegacao.pathname = pathname;
        render(<IlhaNavegacao />);

        expect(screen.getByRole("link", { name: "Lançamentos" })).toHaveAttribute(
            "aria-current",
            "page",
        );
        expect(screen.getByRole("link", { name: "Início" })).not.toHaveAttribute("aria-current");
    });

    it("só o item ativo mostra o nome em texto", () => {
        navegacao.pathname = "/calendario";
        render(<IlhaNavegacao />);

        expect(screen.getByText("Agenda")).toBeInTheDocument();
        for (const nome of ["Início", "Lançamentos", "Relatórios"]) {
            expect(screen.queryByText(nome)).not.toBeInTheDocument();
        }
    });

    it("o + abre a folha de escolha do tipo", async () => {
        render(<IlhaNavegacao />);

        await userEvent.click(screen.getByRole("button", { name: "Novo lançamento" }));

        expect(
            screen.getByRole("dialog", { name: "O que você quer lançar?" }),
        ).toBeInTheDocument();
    });

    it("Nova receita fecha a folha e abre o formulário de receita", async () => {
        render(<IlhaNavegacao />);

        await userEvent.click(screen.getByRole("button", { name: "Novo lançamento" }));
        await userEvent.click(screen.getByRole("button", { name: /Nova receita/ }));

        expect(abrirNovo).toHaveBeenCalledWith("receita", undefined);
        expect(
            screen.queryByRole("dialog", { name: "O que você quer lançar?" }),
        ).not.toBeInTheDocument();
    });
});

describe("prefetch dos links", () => {
    it("adianta os dados da tela no hover e no foco do link", async () => {
        prefetchTela.mockClear();
        render(<IlhaNavegacao />);
        const link = screen.getByRole("link", { name: "Agenda" });

        await userEvent.hover(link);
        expect(prefetchTela).toHaveBeenLastCalledWith("/calendario", 1);

        prefetchTela.mockClear();
        link.focus();
        expect(prefetchTela).toHaveBeenCalledWith("/calendario", 1);
    });
});
