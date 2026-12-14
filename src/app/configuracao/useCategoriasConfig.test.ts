import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Categoria } from "@/lib/hooks/useCategorias";
import { useCategoriasConfig } from "./useCategoriasConfig";

const avisos = vi.hoisted(() => ({ avisoOk: vi.fn(), avisoErro: vi.fn() }));

const sessao = vi.hoisted(() => ({ isLoading: false }));
vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ user: { id: 1, nome: "Dev", email: "dev@mabi.local" }, isLoading: sessao.isLoading }),
}));

vi.mock("@/lib/utils/avisos", () => avisos);

const cat = (id: number, nome: string, extra: Partial<Categoria> = {}): Categoria => ({
    id,
    usuarioId: 1,
    natureza: "despesa",
    nome,
    ativo: true,
    dreGrupo: "DESPESA_OPERACIONAL",
    emUso: 0,
    ...extra,
});

const lista = [
    cat(1, "Salário"),
    cat(2, "Água, Luz e Internet", { ativo: false }),
    cat(3, "Marketing"),
];

const api = vi.hoisted(() => ({ resposta: null as null | { status: number; body: unknown } }));
const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    void url;
    if (init?.method && api.resposta) return Response.json(api.resposta.body, { status: api.resposta.status });
    if (init?.method) return Response.json({ data: {} });
    return Response.json({ data: lista });
});

const chamadas = (metodo: string) => fetchMock.mock.calls.filter(([, init]) => init?.method === metodo);

beforeEach(() => {
    sessao.isLoading = false;
    api.resposta = null;
    fetchMock.mockClear();
    avisos.avisoOk.mockClear();
    avisos.avisoErro.mockClear();
    vi.stubGlobal("fetch", fetchMock);
});

async function montar() {
    const hook = renderHook(() => useCategoriasConfig("despesa"));
    await waitFor(() => expect(hook.result.current.carregando).toBe(false));
    await waitFor(() => expect(hook.result.current.contagens?.todas).toBe(3));
    return hook;
}

describe("useCategoriasConfig", () => {
    it("should not request the categories while the session is being checked", async () => {
        sessao.isLoading = true;
        const { result } = renderHook(() => useCategoriasConfig("despesa"));

        await new Promise((resolve) => setTimeout(resolve, 20));
        expect(fetchMock).not.toHaveBeenCalled();
        expect(result.current.carregando).toBe(true);
    });

    it("should report loading only until the first list arrives, not during the refetch after a change", async () => {
        const estados: boolean[] = [];
        const { result } = renderHook(() => {
            const r = useCategoriasConfig("despesa");
            estados.push(r.carregando);
            return r;
        });
        expect(estados[0]).toBe(true);
        await waitFor(() => expect(result.current.contagens?.todas).toBe(3));
        expect(result.current.carregando).toBe(false);
        const aposCarga = estados.length;

        let liberar = () => {};
        const segura = new Promise<void>((resolve) => (liberar = resolve));
        fetchMock.mockImplementationOnce(async () => Response.json({ data: {} })); // PATCH
        fetchMock.mockImplementationOnce(async () => {
            await segura; // refetch fica pendente
            return Response.json({ data: lista });
        });
        let acao: Promise<void> = Promise.resolve();
        await act(async () => {
            acao = result.current.alternarAtiva(lista[2]);
        });
        await waitFor(() => expect(chamadas("PATCH")).toHaveLength(1));
        expect(result.current.carregando).toBe(false);
        await act(async () => {
            liberar();
            await acao;
        });
        expect(estados.slice(aposCarga)).not.toContain(true);
    });

    it("should not report counts while the first load is pending or after it fails", async () => {
        fetchMock.mockImplementationOnce(async () => Response.json({ error: "falhou" }, { status: 500 }));
        const { result } = renderHook(() => useCategoriasConfig("despesa"));
        expect(result.current.contagens).toBeNull();
        await waitFor(() => expect(result.current.erroAoCarregar).toBe(true));
        expect(result.current.contagens).toBeNull();
    });

    it("should count all, active and inactive categories regardless of the search", async () => {
        const { result } = await montar();
        act(() => result.current.setBusca("mark"));
        expect(result.current.contagens).toEqual({ todas: 3, ativas: 2, inativas: 1 });
        expect(result.current.visiveis.map((c) => c.nome)).toEqual(["Marketing"]);
    });

    it('should find "Água, Luz e Internet" searching "agua" inside the inactive filter', async () => {
        const { result } = await montar();
        act(() => {
            result.current.setFiltro("inativas");
            result.current.setBusca("agua");
        });
        expect(result.current.visiveis.map((c) => c.nome)).toEqual(["Água, Luz e Internet"]);
    });

    it("should return the name error and keep the modal data when the name already exists", async () => {
        const { result } = await montar();
        api.resposta = { status: 400, body: { error: "Categoria já existe" } };
        let retorno: { ok: boolean; erroNome?: string } = { ok: true };
        await act(async () => {
            retorno = await result.current.criar({ natureza: "despesa", nome: "Marketing" });
        });
        expect(retorno).toEqual({ ok: false, erroNome: "Já existe uma categoria com esse nome" });
        expect(avisos.avisoOk).not.toHaveBeenCalled();
        expect(avisos.avisoErro).not.toHaveBeenCalled();
    });

    it("should restore the previous part and warn when changing the part fails", async () => {
        const { result } = await montar();
        api.resposta = { status: 500, body: { error: "falhou" } };
        await act(async () => {
            await result.current.mudarParte(lista[2], "CUSTO_PRODUTO_SERVICO");
        });
        expect(avisos.avisoErro).toHaveBeenCalledWith("Não deu para salvar");
        expect(result.current.visiveis.find((c) => c.id === 3)?.dreGrupo).toBe("DESPESA_OPERACIONAL");
    });

    it("should return ok false and warn when saving fails for a generic reason", async () => {
        const { result } = await montar();
        api.resposta = { status: 500, body: { error: "falhou" } };
        let criado = { ok: true } as { ok: boolean; erroNome?: string };
        let renomeado = { ok: true } as { ok: boolean; erroNome?: string };
        await act(async () => {
            criado = await result.current.criar({ natureza: "despesa", nome: "Peças" });
            renomeado = await result.current.renomear(lista[0], "Salários");
        });
        expect(criado).toEqual({ ok: false });
        expect(renomeado).toEqual({ ok: false });
        expect(avisos.avisoErro).toHaveBeenCalledWith("Não deu para salvar");
    });

    it("should create an expense category in the chosen part", async () => {
        const { result } = await montar();
        let retorno = { ok: false } as { ok: boolean; erroNome?: string };
        await act(async () => {
            retorno = await result.current.criar({ natureza: "despesa", nome: "Peças", dreGrupo: "CUSTO_PRODUTO_SERVICO" });
        });
        expect(retorno).toEqual({ ok: true });
        expect(JSON.parse(chamadas("POST")[0][1]!.body as string)).toEqual({
            usuarioId: 1,
            natureza: "despesa",
            nome: "Peças",
            dreGrupo: "CUSTO_PRODUTO_SERVICO",
        });
        expect(avisos.avisoOk).toHaveBeenCalledWith("Categoria adicionada");
    });

    it("should save name, part and active in a single request", async () => {
        const { result } = await montar();
        let retorno = { ok: false } as { ok: boolean; erroNome?: string };
        await act(async () => {
            retorno = await result.current.atualizar(lista[2], { nome: " Marketing digital ", dreGrupo: "DESPESA_FINANCEIRA", ativo: false });
        });
        expect(retorno).toEqual({ ok: true });
        expect(chamadas("PATCH")).toHaveLength(1);
        expect(JSON.parse(chamadas("PATCH")[0][1]!.body as string)).toEqual({
            nome: "Marketing digital",
            dreGrupo: "DESPESA_FINANCEIRA",
            ativo: false,
        });
        expect(avisos.avisoOk).toHaveBeenCalledExactlyOnceWith("Alterações salvas");
    });

    it("should not call the API when the name is blank", async () => {
        const { result } = await montar();
        let retorno: { ok: boolean; erroNome?: string } = { ok: true };
        await act(async () => {
            retorno = await result.current.renomear(lista[0], "   ");
        });
        expect(retorno).toEqual({ ok: false, erroNome: "Informe o nome" });
        expect(chamadas("PATCH")).toHaveLength(0);
    });

    it("should warn with the category name when toggling and return false when delete fails", async () => {
        const { result } = await montar();
        await act(async () => {
            await result.current.alternarAtiva(lista[2]);
        });
        expect(avisos.avisoOk).toHaveBeenCalledWith("«Marketing» desativada");

        api.resposta = { status: 400, body: { error: "Categoria em uso" } };
        let ok = true;
        await act(async () => {
            ok = await result.current.excluir(lista[0]);
        });
        expect(ok).toBe(false);
        expect(avisos.avisoErro).toHaveBeenCalledWith("Categoria em uso");
    });
});
