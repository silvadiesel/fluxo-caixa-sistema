import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { InvestimentosResposta } from "@/lib/types/investimento.types";
import { getQueryClient } from "@/lib/config/queryClient";
import { useInvestimentos } from "./useInvestimentos";

vi.mock("@/lib/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: 1, nome: "Mabi", email: "m@m" }, isLoading: false }) }));

const avisos = vi.hoisted(() => ({ ok: vi.fn(), erro: vi.fn() }));
vi.mock("@/lib/utils/avisos", () => ({ avisoOk: avisos.ok, avisoErro: avisos.erro }));

const lista = (ativo: boolean): InvestimentosResposta => ({
    ativo,
    investimentos: [{ id: 7, nome: "Cofrinho Nubank", tipo: "cofrinho", valores: [{ id: 1, valor: 3240, data: "2026-12-16" }] }],
});
const json = (corpo: unknown, ok = true) => ({ ok, json: async () => corpo }) as Response;

afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
});

describe("useInvestimentos", () => {
    it("should turn the area on right away and keep it on when the server agrees", async () => {
        let resolver: (r: Response) => void = () => {};
        let noServidor = false;
        vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
            if (init?.method !== "PUT") return Promise.resolve(json({ data: lista(noServidor) }));
            noServidor = JSON.parse(String(init.body)).ativo;
            return new Promise<Response>((r) => (resolver = r));
        }));
        const { result } = renderHook(() => useInvestimentos());
        await waitFor(() => expect(result.current.carregando).toBe(false));
        expect(result.current.ativo).toBe(false);

        let pedido: Promise<boolean> = Promise.resolve(false);
        act(() => {
            pedido = result.current.definirAtivo(true);
        });
        await waitFor(() => expect(result.current.ativo).toBe(true));
        await act(async () => {
            resolver(json({ data: { ativo: true } }));
            await pedido;
        });
        expect(result.current.ativo).toBe(true);
    });

    it("should keep what the server saved when an older load comes back after the click", async () => {
        let noServidor = false;
        let segurar = false;
        const pendentes: (() => void)[] = [];
        vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
            if (init?.method === "PUT") {
                noServidor = JSON.parse(String(init.body)).ativo;
                return Promise.resolve(json({ data: { ativo: noServidor } }));
            }
            const resposta = json({ data: lista(noServidor) });
            if (!segurar) return Promise.resolve(resposta);
            return new Promise<Response>((r) => pendentes.push(() => r(resposta)));
        }));
        const { result } = renderHook(() => useInvestimentos());
        await waitFor(() => expect(result.current.carregando).toBe(false));

        // Uma recarga começa com o valor antigo e só responde depois do clique.
        segurar = true;
        act(() => void getQueryClient().invalidateQueries({ queryKey: ["investimentos"] }));
        segurar = false;
        await act(async () => {
            await result.current.definirAtivo(true);
        });
        await act(async () => {
            pendentes.forEach((responder) => responder());
            await new Promise((r) => setTimeout(r, 20));
        });

        expect(result.current.ativo).toBe(true);
    });

    it("should go back to off and warn when saving the switch fails", async () => {
        vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) =>
            Promise.resolve(init?.method === "PUT" ? json({ error: "x" }, false) : json({ data: lista(false) })),
        ));
        const { result } = renderHook(() => useInvestimentos());
        await waitFor(() => expect(result.current.carregando).toBe(false));

        await act(async () => {
            expect(await result.current.definirAtivo(true)).toBe(false);
            // O react-query avisa os componentes num setTimeout: sem esperar, a leitura seria a de antes de qualquer mudança.
            await new Promise((r) => setTimeout(r, 20));
        });
        expect(result.current.ativo).toBe(false);
        expect(avisos.erro).toHaveBeenCalled();
    });

    it("should send the new investment with its first value and confirm it", async () => {
        const fetchMock = vi.fn((url: string, init?: RequestInit) =>
            Promise.resolve(init?.method === "POST" ? json({ data: { id: 8 } }) : json({ data: lista(true) })),
        );
        vi.stubGlobal("fetch", fetchMock);
        const { result } = renderHook(() => useInvestimentos());
        await waitFor(() => expect(result.current.carregando).toBe(false));

        await act(async () => {
            await result.current.criar({ nome: "CDB Inter", tipo: "renda_fixa", valor: 8000, data: "2026-12-19" });
        });

        const post = fetchMock.mock.calls.find(([, init]) => init?.method === "POST");
        expect(post?.[0]).toBe("/api/investimentoApi");
        expect(JSON.parse(String(post?.[1]?.body))).toEqual({ nome: "CDB Inter", tipo: "renda_fixa", valor: 8000, data: "2026-12-19" });
        expect(avisos.ok).toHaveBeenCalledWith("Investimento adicionado");
    });
});
