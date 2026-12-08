import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "./page";
import type { useLogin } from "./useLogin";

type Login = ReturnType<typeof useLogin>;

const h = vi.hoisted(() => ({ login: null as unknown as Login, medida: true }));

vi.mock("./useLogin", () => ({ useLogin: () => h.login }));
vi.mock("@/lib/hooks/useTelaLarga", () => ({ useTelaLarga: () => true, useTelaMedida: () => h.medida }));

function montarTela(extra: Partial<Login> = {}) {
    h.login = {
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
    return render(<LoginPage />);
}

const FRASE = "Cuidar do caixa não precisa ser chato.";

beforeEach(() => {
    vi.clearAllMocks();
    h.medida = true;
});

describe("LoginPage no computador", () => {
    it("should render nothing until the window width is known, so the phone layout never flashes", () => {
        h.medida = false;
        const { container } = montarTela();
        expect(container).toBeEmptyDOMElement();
    });

    it('should show the logo, the phrase, "Bem-vindo", email and password, without subtitle, password recovery link or terms', () => {
        montarTela();

        expect(screen.getByText("mabi")).toBeVisible();
        expect(screen.getByText("finanças")).toBeVisible();
        expect(screen.getByText((_, el) => el?.tagName === "P" && el.textContent === FRASE)).toBeVisible();
        expect(screen.getByText("Controle total do seu fluxo de caixa em uma plataforma simples e intuitiva.")).toBeVisible();
        expect(screen.getByRole("heading", { name: "Bem-vindo" })).toBeVisible();
        expect(screen.getByLabelText("Email")).toHaveAttribute("placeholder", "seu@email.com");
        expect(screen.getByLabelText("Senha")).toHaveAttribute("type", "password");
        expect(screen.queryByLabelText("Nome completo")).not.toBeInTheDocument();
        expect(screen.queryByLabelText("Confirmar senha")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();

        expect(screen.queryByText(/Entre com suas credenciais/)).not.toBeInTheDocument();
        expect(screen.queryByText(/Esqueceu sua senha/)).not.toBeInTheDocument();
        expect(screen.queryByText(/Termos de Uso/)).not.toBeInTheDocument();
        expect(screen.queryByText(/^ou$/)).not.toBeInTheDocument();
    });

    it('should show the four fields and "Criar conta" in the create mode, and call trocarModo from "Fazer login"', async () => {
        montarTela({ modo: "criar" });

        expect(screen.getByRole("heading", { name: "Criar conta" })).toBeVisible();
        expect(["Nome completo", "Email", "Senha", "Confirmar senha"].map((r) => screen.getByLabelText(r))).toHaveLength(4);
        expect(screen.getByRole("button", { name: "Criar conta" })).toBeEnabled();
        expect(screen.getByText("Já tem uma conta?")).toBeVisible();

        await userEvent.click(screen.getByRole("button", { name: "Fazer login" }));
        expect(h.login.trocarModo).toHaveBeenCalledTimes(1);
        expect(h.login.enviar).not.toHaveBeenCalled();
    });

    it("should show the field error under its field and mark it invalid", () => {
        montarTela({ erros: { email: "Informe um email válido." } });

        const email = screen.getByLabelText("Email");
        expect(email).toHaveAttribute("aria-invalid", "true");
        expect(email).toHaveAccessibleDescription("Informe um email válido.");
        expect(screen.getByLabelText("Senha")).not.toHaveAttribute("aria-invalid");
    });

    it('should show "Entrando…" and disable the button while sending', () => {
        const { unmount } = montarTela({ enviando: true });
        expect(screen.getByRole("button", { name: "Entrando…" })).toBeDisabled();
        unmount();

        montarTela({ modo: "criar", enviando: true });
        expect(screen.getByRole("button", { name: "Criando conta…" })).toBeDisabled();
    });

    it("should toggle mostrar/ocultar on both password fields without submitting", async () => {
        const { unmount } = montarTela({ modo: "criar" });
        await userEvent.click(screen.getByRole("button", { name: "mostrar" }));
        expect(h.login.alternarSenha).toHaveBeenCalledTimes(1);
        expect(h.login.enviar).not.toHaveBeenCalled();
        unmount();

        montarTela({ modo: "criar", mostrarSenha: true });
        expect(screen.getByLabelText("Senha")).toHaveAttribute("type", "text");
        expect(screen.getByLabelText("Confirmar senha")).toHaveAttribute("type", "text");
        expect(screen.getByRole("button", { name: "ocultar" })).toBeVisible();
    });

    it("should set autocomplete for the browser password manager", () => {
        const { unmount } = montarTela();
        expect(screen.getByLabelText("Email")).toHaveAttribute("autocomplete", "email");
        expect(screen.getByLabelText("Senha")).toHaveAttribute("autocomplete", "current-password");
        unmount();

        montarTela({ modo: "criar" });
        expect(screen.getByLabelText("Nome completo")).toHaveAttribute("autocomplete", "name");
        expect(screen.getByLabelText("Email")).toHaveAttribute("autocomplete", "email");
        expect(screen.getByLabelText("Senha")).toHaveAttribute("autocomplete", "new-password");
        expect(screen.getByLabelText("Confirmar senha")).toHaveAttribute("autocomplete", "new-password");
    });

    it("should submit with Enter", async () => {
        montarTela();
        await userEvent.type(screen.getByLabelText("Email"), "{Enter}");
        expect(h.login.enviar).toHaveBeenCalledTimes(1);
    });
});
