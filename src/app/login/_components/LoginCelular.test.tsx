import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { criarLogin, FRASE } from "../loginDeTeste";
import { LoginCelular } from "./LoginCelular";

describe("LoginCelular", () => {
    it('should show the logo, the plant, the phrase and "Bem-vindo", without the support text', () => {
        render(<LoginCelular login={criarLogin()} />);

        expect(screen.getByText("mabi")).toBeVisible();
        expect(screen.getByText("finanças")).toBeVisible();
        expect(screen.getByTestId("planta")).toBeInTheDocument();
        expect(screen.getByText((_, el) => el?.tagName === "P" && el.textContent === FRASE)).toBeVisible();
        expect(screen.getByRole("heading", { name: "Bem-vindo" })).toBeVisible();

        expect(screen.queryByText(/Controle total do seu fluxo de caixa/)).not.toBeInTheDocument();
    });

    it("should not render the plant in create mode and render it again back in entrar", () => {
        const { rerender } = render(<LoginCelular login={criarLogin({ modo: "criar" })} />);
        expect(screen.getByRole("heading", { name: "Criar conta" })).toBeVisible();
        expect(screen.queryByTestId("planta")).not.toBeInTheDocument();

        rerender(<LoginCelular login={criarLogin({ modo: "entrar" })} />);
        expect(screen.getByRole("heading", { name: "Bem-vindo" })).toBeVisible();
        expect(screen.getByTestId("planta")).toBeInTheDocument();
    });
});
