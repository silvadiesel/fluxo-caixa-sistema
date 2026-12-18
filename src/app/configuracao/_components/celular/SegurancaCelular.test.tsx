import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SegurancaCelular } from "./SegurancaCelular";

const vazios = { senhaAtual: "", novaSenha: "", confirmarSenha: "" };

function renderizar(props: Partial<Parameters<typeof SegurancaCelular>[0]> = {}) {
    const handlers = { onMudar: vi.fn(), onEnviar: vi.fn() };
    render(<SegurancaCelular valores={vazios} erros={{}} enviando={false} {...handlers} {...props} />);
    return handlers;
}

describe("SegurancaCelular", () => {
    it("should show the error of each field as its description", () => {
        renderizar({ erros: { senhaAtual: "Erro atual", novaSenha: "Erro nova", confirmarSenha: "Erro confirmar" } });

        expect(screen.getByLabelText("Senha atual")).toHaveAccessibleDescription("Erro atual");
        expect(screen.getByLabelText("Nova senha")).toHaveAccessibleDescription("Erro nova");
        expect(screen.getByLabelText("Confirmar nova senha")).toHaveAccessibleDescription("Erro confirmar");
        expect(screen.getByLabelText("Senha atual")).toBeInvalid();
    });

    it("should not flag fields without error", () => {
        renderizar({ erros: { novaSenha: "Use pelo menos 8 caracteres" } });

        expect(screen.getByLabelText("Senha atual")).toBeValid();
        expect(screen.getByLabelText("Confirmar nova senha")).toBeValid();
    });

    it("should report the typed value with the field name", async () => {
        const { onMudar } = renderizar();

        await userEvent.type(screen.getByLabelText("Senha atual"), "a");
        expect(onMudar).toHaveBeenLastCalledWith("senhaAtual", "a");
        await userEvent.type(screen.getByLabelText("Nova senha"), "b");
        expect(onMudar).toHaveBeenLastCalledWith("novaSenha", "b");
        await userEvent.type(screen.getByLabelText("Confirmar nova senha"), "c");
        expect(onMudar).toHaveBeenLastCalledWith("confirmarSenha", "c");
    });

    it("should submit with the button", async () => {
        const { onEnviar } = renderizar();
        await userEvent.click(screen.getByRole("button", { name: "Alterar senha" }));
        expect(onEnviar).toHaveBeenCalledTimes(1);
    });

    it("should disable the button while sending", () => {
        renderizar({ enviando: true });

        expect(screen.getByRole("button", { name: "Alterar senha" })).toBeDisabled();
    });
});
