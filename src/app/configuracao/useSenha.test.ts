import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSenha } from "./useSenha";

const avisos = vi.hoisted(() => ({ avisoOk: vi.fn(), avisoErro: vi.fn() }));

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" }, isLoading: false }),
}));

vi.mock("@/lib/utils/avisos", () => avisos);

const fetchMock = vi.fn();

beforeEach(() => {
    fetchMock.mockReset();
    avisos.avisoOk.mockClear();
    avisos.avisoErro.mockClear();
    vi.stubGlobal("fetch", fetchMock);
});

function preencher(result: { current: ReturnType<typeof useSenha> }, a: string, n: string, c: string) {
    act(() => {
        result.current.mudar("senhaAtual", a);
        result.current.mudar("novaSenha", n);
        result.current.mudar("confirmarSenha", c);
    });
}

describe("useSenha", () => {
    it("should show each password error next to its field and not call the API", async () => {
        const { result } = renderHook(() => useSenha());

        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({
            senhaAtual: "Preencha este campo",
            novaSenha: "Preencha este campo",
            confirmarSenha: "Preencha este campo",
        });

        preencher(result, "antiga", "abcdef", "abcdeg");
        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({ confirmarSenha: "As senhas não são iguais" });

        preencher(result, "antiga", "abc", "abc");
        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({ novaSenha: "Use pelo menos 6 caracteres" });

        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('should put "Senha atual incorreta" on the current password field', async () => {
        fetchMock.mockResolvedValue(Response.json({ error: "Senha atual incorreta" }, { status: 401 }));
        const { result } = renderHook(() => useSenha());
        preencher(result, "errada", "abcdef", "abcdef");
        await act(async () => result.current.enviar());
        expect(result.current.erros).toEqual({ senhaAtual: "Senha atual incorreta" });
        expect(avisos.avisoOk).not.toHaveBeenCalled();

        act(() => result.current.mudar("senhaAtual", "x"));
        expect(result.current.erros.senhaAtual).toBeUndefined();
    });

    it("should clear the fields and warn after changing the password", async () => {
        fetchMock.mockResolvedValue(Response.json({ data: {} }));
        const { result } = renderHook(() => useSenha());
        preencher(result, "antiga", "abcdef", "abcdef");
        await act(async () => result.current.enviar());
        expect(avisos.avisoOk).toHaveBeenCalledWith("Senha alterada");
        expect(result.current.valores).toEqual({ senhaAtual: "", novaSenha: "", confirmarSenha: "" });
    });
});
