import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useLogin } from "./useLogin";

const avisos = vi.hoisted(() => ({ avisoOk: vi.fn(), avisoErro: vi.fn(), fecharAviso: vi.fn() }));
const auth = vi.hoisted(() => ({ login: vi.fn(), isAuthenticated: false }));
const router = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("@/lib/hooks/useAuth", () => ({ useAuth: () => auth }));
vi.mock("@/lib/utils/avisos", () => avisos);
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const fetchMock = vi.fn();
const USUARIO = { id: 1, nome: "Dev", email: "dev@mabi.local" };

beforeEach(() => {
    fetchMock.mockReset();
    avisos.avisoOk.mockClear();
    avisos.avisoErro.mockClear();
    let aviso = 0;
    avisos.avisoErro.mockImplementation(() => `aviso-${++aviso}`);
    avisos.fecharAviso.mockClear();
    auth.login.mockClear();
    auth.isAuthenticated = false;
    router.push.mockClear();
    vi.stubGlobal("fetch", fetchMock);
});

type Hook = { current: ReturnType<typeof useLogin> };

function preencher(result: Hook, valores: Partial<ReturnType<typeof useLogin>["valores"]>) {
    act(() => {
        for (const [campo, valor] of Object.entries(valores)) {
            result.current.mudar(campo as keyof typeof valores, valor);
        }
    });
}

describe("useLogin", () => {
    it('should show "Preencha este campo" under each empty field and not call the API', async () => {
        const { result } = renderHook(() => useLogin());

        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({ email: "Preencha este campo", senha: "Preencha este campo" });

        act(() => result.current.trocarModo());
        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({
            nome: "Preencha este campo",
            email: "Preencha este campo",
            senha: "Preencha este campo",
            confirmarSenha: "Preencha este campo",
        });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("should ask for a valid email when it has no @", async () => {
        const { result } = renderHook(() => useLogin());
        preencher(result, { email: "dev.mabi.local", senha: "abcdefgh" });
        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({ email: "Informe um email válido." });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each(["@", "a@", "@b.com", "dev @mabi.local"])("should ask for a valid email when it is %j", async (email) => {
        const { result } = renderHook(() => useLogin());
        preencher(result, { email, senha: "abcdefgh" });
        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({ email: "Informe um email válido." });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("should let an account whose domain has no dot log in, as the old form allowed, but not create one", async () => {
        fetchMock.mockResolvedValue(Response.json({ user: USUARIO }));
        const { result } = renderHook(() => useLogin());
        preencher(result, { email: "ana@localhost", senha: "abcdefgh" });
        await act(async () => result.current.enviar());
        expect(fetchMock).toHaveBeenCalledTimes(1);

        const criar = renderHook(() => useLogin()).result;
        act(() => criar.current.trocarModo());
        preencher(criar, { nome: "Ana", email: "ana@localhost", senha: "abcdefgh", confirmarSenha: "abcdefgh" });
        await act(async () => criar.current.enviar());
        expect(criar.current.erros).toEqual({ email: "Informe um email válido." });
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("should show the password length and mismatch errors when creating an account", async () => {
        const { result } = renderHook(() => useLogin());
        act(() => result.current.trocarModo());

        preencher(result, { nome: "Dev", email: "dev@mabi.local", senha: "abc", confirmarSenha: "abc" });
        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({ senha: "A senha deve ter pelo menos 8 caracteres." });

        preencher(result, { senha: "abcdefgh", confirmarSenha: "abcdefgi" });
        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({ confirmarSenha: "As senhas não são iguais." });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('should show "Email ou senha incorretos." under the password on 401', async () => {
        fetchMock.mockResolvedValue(Response.json({ error: "x" }, { status: 401 }));
        const { result } = renderHook(() => useLogin());
        preencher(result, { email: "dev@mabi.local", senha: "errada" });
        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({ senha: "Email ou senha incorretos." });
        expect(avisos.avisoErro).not.toHaveBeenCalled();
    });

    it('should show "Já existe uma conta com esse email." under the email on 409', async () => {
        fetchMock.mockResolvedValue(Response.json({ error: "x" }, { status: 409 }));
        const { result } = renderHook(() => useLogin());
        act(() => result.current.trocarModo());
        preencher(result, { nome: "Dev", email: "dev@mabi.local", senha: "abcdefgh", confirmarSenha: "abcdefgh" });
        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({ email: "Já existe uma conta com esse email." });
        expect(fetchMock).toHaveBeenCalledWith(
            "/api/auth/register",
            expect.objectContaining({ body: JSON.stringify({ nome: "Dev", email: "dev@mabi.local", senha: "abcdefgh" }) }),
        );
    });

    it("should log in and go to / without any notice", async () => {
        fetchMock.mockResolvedValue(Response.json({ user: USUARIO }));
        const { result } = renderHook(() => useLogin());
        preencher(result, { email: "dev@mabi.local", senha: "abcdefgh" });
        await act(async () => result.current.enviar());
        expect(fetchMock).toHaveBeenCalledWith(
            "/api/auth/login",
            expect.objectContaining({ body: JSON.stringify({ email: "dev@mabi.local", senha: "abcdefgh" }) }),
        );
        expect(auth.login).toHaveBeenCalledWith(USUARIO);
        expect(router.push).toHaveBeenCalledWith("/");
        expect(avisos.avisoOk).not.toHaveBeenCalled();
        expect(avisos.avisoErro).not.toHaveBeenCalled();
    });

    it('should announce "Conta criada", clear the form and go back to entrar', async () => {
        fetchMock.mockResolvedValue(Response.json({ user: USUARIO }, { status: 201 }));
        const { result } = renderHook(() => useLogin());
        act(() => result.current.trocarModo());
        preencher(result, { nome: "Dev", email: "dev@mabi.local", senha: "abcdefgh", confirmarSenha: "abcdefgh" });
        await act(async () => result.current.enviar());
        expect(avisos.avisoOk).toHaveBeenCalledWith("Conta criada", { descricao: "Entre com seu email e senha" });
        expect(result.current.valores).toEqual({ nome: "", email: "", senha: "", confirmarSenha: "" });
        expect(result.current.modo).toBe("entrar");
        expect(auth.login).not.toHaveBeenCalled();
    });

    it("should hide the password again after the account is created", async () => {
        fetchMock.mockResolvedValue(Response.json({ user: USUARIO }, { status: 201 }));
        const { result } = renderHook(() => useLogin());
        act(() => result.current.trocarModo());
        act(() => result.current.alternarSenha());
        preencher(result, { nome: "Dev", email: "dev@mabi.local", senha: "abcdefgh", confirmarSenha: "abcdefgh" });
        await act(async () => result.current.enviar());
        expect(result.current.mostrarSenha).toBe(false);
    });

    it("should drop the previous server error when sending again", async () => {
        fetchMock.mockResolvedValueOnce(Response.json({ error: "x" }, { status: 401 }));
        fetchMock.mockResolvedValueOnce(new Response("<html>erro</html>", { status: 500 }));
        const { result } = renderHook(() => useLogin());
        preencher(result, { email: "dev@mabi.local", senha: "errada" });
        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({ senha: "Email ou senha incorretos." });

        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({});
        expect(avisos.avisoErro).toHaveBeenCalledWith("Não deu para entrar", expect.objectContaining({ descricao: "Tente de novo." }));
    });

    it("should show the server wait time when there were too many attempts", async () => {
        fetchMock.mockResolvedValue(Response.json({ error: "Tente de novo em 12 minutos." }, { status: 429 }));
        const { result } = renderHook(() => useLogin());
        preencher(result, { email: "dev@mabi.local", senha: "errada" });
        await act(async () => result.current.enviar());
        expect(avisos.avisoErro).toHaveBeenCalledWith("Muitas tentativas", { descricao: "Tente de novo em 12 minutos." });
        expect(result.current.erros).toEqual({});
        expect(result.current.enviando).toBe(false);
    });

    it("should show the failure notice when the server answers 500 with a non-JSON body, and release the button", async () => {
        fetchMock.mockResolvedValue(new Response("<html>erro</html>", { status: 500 }));
        const { result } = renderHook(() => useLogin());
        preencher(result, { email: "dev@mabi.local", senha: "abcdefgh" });
        await act(async () => result.current.enviar());
        expect(avisos.avisoErro).toHaveBeenCalledWith("Não deu para entrar", expect.objectContaining({ descricao: "Tente de novo." }));
        expect(result.current.enviando).toBe(false);
    });

    it("should show the failure notice for creating when the network fails", async () => {
        fetchMock.mockRejectedValue(new TypeError("fetch failed"));
        const { result } = renderHook(() => useLogin());
        act(() => result.current.trocarModo());
        preencher(result, { nome: "Dev", email: "dev@mabi.local", senha: "abcdefgh", confirmarSenha: "abcdefgh" });
        await act(async () => result.current.enviar());
        expect(avisos.avisoErro).toHaveBeenCalledWith("Não deu para criar a conta", expect.objectContaining({ descricao: "Tente de novo." }));
        expect(result.current.enviando).toBe(false);
    });

    it("should close the previous failure notice when sending again", async () => {
        fetchMock.mockRejectedValueOnce(new TypeError("fetch failed")).mockResolvedValueOnce(new Response(null, { status: 201 }));
        const { result } = renderHook(() => useLogin());
        act(() => result.current.trocarModo());
        preencher(result, { nome: "Dev", email: "dev@mabi.local", senha: "abcdefgh", confirmarSenha: "abcdefgh" });
        await act(async () => result.current.enviar());
        const id = avisos.avisoErro.mock.results[0].value;
        expect(id).toBeDefined();
        avisos.fecharAviso.mockClear();
        await act(async () => result.current.enviar());
        expect(avisos.fecharAviso).toHaveBeenCalledWith(id);
        expect(avisos.avisoOk).toHaveBeenCalledWith("Conta criada", { descricao: "Entre com seu email e senha" });
    });

    it("should give each failure its own notice id, so closing the previous one never hits the new one", async () => {
        fetchMock.mockRejectedValue(new TypeError("fetch failed"));
        const { result } = renderHook(() => useLogin());
        preencher(result, { email: "dev@mabi.local", senha: "abcdefgh" });
        await act(async () => result.current.enviar());
        await act(async () => result.current.enviar());
        const [primeiro, segundo] = avisos.avisoErro.mock.results.map((r) => r.value);
        expect(primeiro).not.toBe(segundo);
        expect(avisos.fecharAviso).toHaveBeenCalledWith(primeiro);
        expect(avisos.fecharAviso).not.toHaveBeenCalledWith(segundo);
    });

    it("should close the previous failure notice even when the new attempt stops on a field error", async () => {
        fetchMock.mockRejectedValue(new TypeError("fetch failed"));
        const { result } = renderHook(() => useLogin());
        preencher(result, { email: "dev@mabi.local", senha: "abcdefgh" });
        await act(async () => result.current.enviar());
        const id = avisos.avisoErro.mock.results[0].value;
        avisos.fecharAviso.mockClear();
        preencher(result, { email: "" });
        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({ email: "Preencha este campo" });
        expect(avisos.fecharAviso).toHaveBeenCalledWith(id);
    });

    it("should call the API once when enviar runs twice before the answer", async () => {
        fetchMock.mockResolvedValue(Response.json({ user: USUARIO }));
        const { result } = renderHook(() => useLogin());
        preencher(result, { email: "dev@mabi.local", senha: "abcdefgh" });
        await act(async () => {
            await Promise.all([result.current.enviar(), result.current.enviar()]);
        });
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("should stay busy after logging in, so a click while / loads does not send again", async () => {
        fetchMock.mockResolvedValue(Response.json({ user: USUARIO }));
        const { result } = renderHook(() => useLogin());
        preencher(result, { email: "dev@mabi.local", senha: "abcdefgh" });
        await act(async () => result.current.enviar());
        expect(result.current.enviando).toBe(true);
        await act(async () => result.current.enviar());
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("should not switch mode while sending, so the answer lands on the right screen", async () => {
        let responder!: (r: Response) => void;
        fetchMock.mockReturnValue(new Promise<Response>((r) => (responder = r)));
        const { result } = renderHook(() => useLogin());
        act(() => result.current.trocarModo());
        preencher(result, { nome: "Dev", email: "dev@mabi.local", senha: "abcdefgh", confirmarSenha: "abcdefgh" });
        let envio!: Promise<void>;
        act(() => {
            envio = result.current.enviar();
        });
        act(() => result.current.trocarModo());
        expect(result.current.modo).toBe("criar");
        await act(async () => {
            responder(new Response(null, { status: 409 }));
            await envio;
        });
        expect(result.current.erros).toEqual({ email: "Já existe uma conta com esse email." });
    });

    it("should clear a field error when the field changes", async () => {
        const { result } = renderHook(() => useLogin());
        await act(async () => result.current.enviar());
        act(() => result.current.mudar("email", "a"));
        expect(result.current.erros).toEqual({ senha: "Preencha este campo" });
    });

    it("should clear errors and keep the values when switching mode", async () => {
        const { result } = renderHook(() => useLogin());
        preencher(result, { email: "dev@mabi.local" });
        await act(async () => result.current.enviar());
        expect(result.current.erros.senha).toBeDefined();

        act(() => result.current.trocarModo());
        expect(result.current.modo).toBe("criar");
        expect(result.current.erros).toEqual({});
        expect(result.current.valores.email).toBe("dev@mabi.local");
    });

    it("should redirect to / when already authenticated", () => {
        auth.isAuthenticated = true;
        renderHook(() => useLogin());
        expect(router.push).toHaveBeenCalledWith("/");
    });
});
