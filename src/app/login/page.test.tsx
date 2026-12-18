import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { criarLogin, type Login } from "./loginDeTeste";
import LoginPage from "./page";

const h = vi.hoisted(() => ({ login: null as unknown as Login, larga: true, medida: true }));

vi.mock("./useLogin", () => ({ useLogin: () => h.login }));
vi.mock("@/lib/hooks/useTelaLarga", () => ({ useTelaLarga: () => h.larga, useTelaMedida: () => h.medida }));

const TEXTO_DE_APOIO = /Controle total do seu fluxo de caixa/;

beforeEach(() => {
    h.login = criarLogin();
    h.larga = true;
    h.medida = true;
});

describe("LoginPage", () => {
    it("should render nothing until the window width is known, so the phone layout never flashes", () => {
        h.medida = false;
        const { container } = render(<LoginPage />);
        expect(container).toBeEmptyDOMElement();
    });

    it("should show the computer layout from 1024px", () => {
        render(<LoginPage />);
        expect(screen.getByText(TEXTO_DE_APOIO)).toBeVisible();
        expect(screen.getByRole("heading", { name: "Bem-vindo" })).toBeVisible();
    });

    it("should show the phone layout below 1024px", () => {
        h.larga = false;
        render(<LoginPage />);
        expect(screen.queryByText(TEXTO_DE_APOIO)).not.toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Bem-vindo" })).toBeVisible();
    });
});
