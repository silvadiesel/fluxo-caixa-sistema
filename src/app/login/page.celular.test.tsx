import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "./page";
import type { useLogin } from "./useLogin";

type Login = ReturnType<typeof useLogin>;

const h = vi.hoisted(() => ({ login: null as unknown as Login }));

vi.mock("./useLogin", () => ({ useLogin: () => h.login }));
vi.mock("@/lib/hooks/useTelaLarga", () => ({ useTelaLarga: () => false, useTelaMedida: () => true }));

function criarLogin(extra: Partial<Login> = {}): Login {
    return {
        modo: "entrar",
        trocarModo: vi.fn(),
        valores: { nome: "", email: "", senha: "", confirmarSenha: "" },
        erros: {},
        mudar: vi.fn(),
        mostrarSenha: false,
        alternarSenha: vi.fn(),
        enviando: false,
        enviar: vi.fn(async () => {}),
        ...extra,
    };
}

function montarTela(extra: Partial<Login> = {}) {
    h.login = criarLogin(extra);
    return render(<LoginPage />);
}

const FRASE = "Cuidar do caixa não precisa ser chato.";

beforeEach(() => vi.clearAllMocks());

describe("LoginPage no celular", () => {
    it('should show the logo, the plant, the centered phrase and "Bem-vindo", without the support text', () => {
        montarTela();

        expect(screen.getByText("mabi")).toBeVisible();
        expect(screen.getByText("finanças")).toBeVisible();
        expect(screen.getByTestId("planta")).toBeInTheDocument();
        expect(screen.getByText((_, el) => el?.tagName === "P" && el.textContent === FRASE)).toBeVisible();
        expect(screen.getByRole("heading", { name: "Bem-vindo" })).toBeVisible();
        expect(screen.getByLabelText("Email")).toBeVisible();
        expect(screen.getByLabelText("Senha")).toBeVisible();
        expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();

        expect(screen.queryByText(/Controle total do seu fluxo de caixa/)).not.toBeInTheDocument();
    });

    it("should not render the plant in create mode and render it again back in entrar", () => {
        const { rerender } = montarTela({ modo: "criar" });
        expect(screen.getByRole("heading", { name: "Criar conta" })).toBeVisible();
        expect(screen.queryByTestId("planta")).not.toBeInTheDocument();

        h.login = criarLogin({ modo: "entrar" });
        rerender(<LoginPage />);
        expect(screen.getByRole("heading", { name: "Bem-vindo" })).toBeVisible();
        expect(screen.getByTestId("planta")).toBeInTheDocument();
    });

    it("should show neither the password recovery link nor the terms", () => {
        const { unmount } = montarTela();
        expect(screen.queryByText(/Esqueceu sua senha/)).not.toBeInTheDocument();
        expect(screen.queryByText(/Termos de Uso/)).not.toBeInTheDocument();
        expect(screen.queryByText(/Política de Privacidade/)).not.toBeInTheDocument();
        unmount();

        montarTela({ modo: "criar" });
        expect(screen.queryByText(/Termos de Uso/)).not.toBeInTheDocument();
        expect(screen.queryByText(/Política de Privacidade/)).not.toBeInTheDocument();
    });
});
