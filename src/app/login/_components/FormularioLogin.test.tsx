import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { criarLogin, type Login } from "../loginDeTeste";
import { FormularioLogin } from "./FormularioLogin";

function montar(extra: Partial<Login> = {}, variante: "computador" | "celular" = "computador") {
    const login = criarLogin(extra);
    return { login, ...render(<FormularioLogin login={login} variante={variante} />) };
}

describe("FormularioLogin", () => {
    it.each(["computador", "celular"] as const)(
        'should show "Bem-vindo", email and password on the %s, without subtitle, password recovery link or terms',
        (variante) => {
            montar({}, variante);

            expect(screen.getByRole("heading", { name: "Bem-vindo" })).toBeVisible();
            expect(screen.getByLabelText("Email")).toHaveAttribute("placeholder", "seu@email.com");
            expect(screen.getByLabelText("Senha")).toHaveAttribute("type", "password");
            expect(screen.queryByLabelText("Nome completo")).not.toBeInTheDocument();
            expect(screen.queryByLabelText("Confirmar senha")).not.toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();

            expect(screen.queryByText(/Entre com suas credenciais/)).not.toBeInTheDocument();
            expect(screen.queryByText(/Esqueceu sua senha/)).not.toBeInTheDocument();
            expect(screen.queryByText(/Termos de Uso/)).not.toBeInTheDocument();
            expect(screen.queryByText(/Política de Privacidade/)).not.toBeInTheDocument();
            expect(screen.queryByText(/^ou$/)).not.toBeInTheDocument();
        },
    );

    it('should show the four fields and "Criar conta" in the create mode, and call trocarModo from "Fazer login"', async () => {
        const { login } = montar({ modo: "criar" });

        expect(screen.getByRole("heading", { name: "Criar conta" })).toBeVisible();
        expect(["Nome completo", "Email", "Senha", "Confirmar senha"].map((r) => screen.getByLabelText(r))).toHaveLength(4);
        expect(screen.getByRole("button", { name: "Criar conta" })).toBeEnabled();
        expect(screen.getByText("Já tem uma conta?")).toBeVisible();
        expect(screen.queryByText(/Termos de Uso/)).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "Fazer login" }));
        expect(login.trocarModo).toHaveBeenCalledTimes(1);
        expect(login.enviar).not.toHaveBeenCalled();
    });

    it("should show the field error under its field and mark it invalid", () => {
        montar({ erros: { email: "Informe um email válido." } });

        const email = screen.getByLabelText("Email");
        expect(email).toHaveAttribute("aria-invalid", "true");
        expect(email).toHaveAccessibleDescription("Informe um email válido.");
        expect(screen.getByLabelText("Senha")).not.toHaveAttribute("aria-invalid");
    });

    it('should show "Entrando…" and disable the button and the mode switch while sending', () => {
        const { unmount } = montar({ enviando: true });
        expect(screen.getByRole("button", { name: "Entrando…" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Criar conta" })).toBeDisabled();
        unmount();

        montar({ modo: "criar", enviando: true });
        expect(screen.getByRole("button", { name: "Criando conta…" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Fazer login" })).toBeDisabled();
    });

    it("should toggle mostrar/ocultar on both password fields without submitting", async () => {
        const { login, unmount } = montar({ modo: "criar" });
        await userEvent.click(screen.getByRole("button", { name: "mostrar" }));
        expect(login.alternarSenha).toHaveBeenCalledTimes(1);
        expect(login.enviar).not.toHaveBeenCalled();
        unmount();

        montar({ modo: "criar", mostrarSenha: true });
        expect(screen.getByLabelText("Senha")).toHaveAttribute("type", "text");
        expect(screen.getByLabelText("Confirmar senha")).toHaveAttribute("type", "text");
        expect(screen.getByRole("button", { name: "ocultar" })).toBeVisible();
    });

    it("should set autocomplete for the browser password manager", () => {
        const { unmount } = montar();
        expect(screen.getByLabelText("Email")).toHaveAttribute("autocomplete", "email");
        expect(screen.getByLabelText("Senha")).toHaveAttribute("autocomplete", "current-password");
        unmount();

        montar({ modo: "criar" });
        expect(screen.getByLabelText("Nome completo")).toHaveAttribute("autocomplete", "name");
        expect(screen.getByLabelText("Email")).toHaveAttribute("autocomplete", "email");
        expect(screen.getByLabelText("Senha")).toHaveAttribute("autocomplete", "new-password");
        expect(screen.getByLabelText("Confirmar senha")).toHaveAttribute("autocomplete", "new-password");
    });

    it("should call mudar with the typed value", async () => {
        const { login } = montar();
        await userEvent.type(screen.getByLabelText("Email"), "a");
        expect(login.mudar).toHaveBeenCalledWith("email", "a");
    });

    it("should submit with Enter", async () => {
        const { login } = montar();
        await userEvent.type(screen.getByLabelText("Email"), "{Enter}");
        expect(login.enviar).toHaveBeenCalledTimes(1);
    });
});
