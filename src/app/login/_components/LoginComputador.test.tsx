import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { criarLogin, FRASE } from "../loginDeTeste";
import { LoginComputador } from "./LoginComputador";

describe("LoginComputador", () => {
    it("should show the logo, the phrase, the support text, the plant and the form", () => {
        render(<LoginComputador login={criarLogin()} />);

        expect(screen.getByText("mabi")).toBeVisible();
        expect(screen.getByText("finanças")).toBeVisible();
        expect(screen.getByText((_, el) => el?.tagName === "P" && el.textContent === FRASE)).toBeVisible();
        expect(screen.getByText("Controle total do seu fluxo de caixa em uma plataforma simples e intuitiva.")).toBeVisible();
        expect(screen.getByTestId("planta")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Bem-vindo" })).toBeVisible();
    });

    it("should keep the plant in create mode", () => {
        render(<LoginComputador login={criarLogin({ modo: "criar" })} />);

        expect(screen.getByRole("heading", { name: "Criar conta" })).toBeVisible();
        expect(screen.getByTestId("planta")).toBeInTheDocument();
    });
});
