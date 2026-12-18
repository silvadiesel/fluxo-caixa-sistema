import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ModalSair } from "./ModalSair";

const mocks = vi.hoisted(() => ({ push: vi.fn(), logout: vi.fn() }));

vi.mock("next/navigation", () => ({
    usePathname: () => "/",
    useRouter: () => ({ push: mocks.push }),
}));

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({
        user: { id: 1, nome: "Larissa Silva", email: "larissa@oficina.com.br" },
        logout: mocks.logout,
    }),
}));

describe("ModalSair", () => {
    beforeEach(() => {
        mocks.push.mockClear();
        mocks.logout.mockClear();
    });

    it("mostra o nome e o e-mail da pessoa logada", () => {
        render(<ModalSair open onOpenChange={() => {}} />);

        const dialogo = screen.getByRole("dialog", { name: "Sair da conta?" });
        expect(dialogo).toHaveTextContent("Larissa Silva");
        expect(dialogo).toHaveTextContent("larissa@oficina.com.br");
        expect(dialogo).toHaveTextContent("LS");
    });

    it("sai da conta e volta para o login ao confirmar", async () => {
        render(<ModalSair open onOpenChange={() => {}} />);

        await userEvent.click(screen.getByRole("button", { name: "Sair" }));

        expect(mocks.logout).toHaveBeenCalledOnce();
        expect(mocks.push).toHaveBeenCalledWith("/login");
    });

    it("fecha sem sair ao cancelar", async () => {
        const onOpenChange = vi.fn();
        render(<ModalSair open onOpenChange={onOpenChange} />);

        await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));

        expect(onOpenChange).toHaveBeenCalledWith(false);
        expect(mocks.logout).not.toHaveBeenCalled();
    });
});
