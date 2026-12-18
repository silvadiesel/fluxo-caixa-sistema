// Login falso para os testes da tela de Login; não é importado pela aplicação.
import { vi } from "vitest";
import type { useLogin } from "./useLogin";

export type Login = ReturnType<typeof useLogin>;

export const FRASE = "Cuidar do caixa não precisa ser chato.";

export function criarLogin(extra: Partial<Login> = {}): Login {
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
