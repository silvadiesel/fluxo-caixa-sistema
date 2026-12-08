import { useMemo, useState } from "react";
import { useAuth } from "@/lib/hooks/useAuth";
import { useCategorias, type Categoria } from "@/lib/hooks/useCategorias";
import type { ParteDespesa } from "@/lib/types/dre.types";
import { avisoErro, avisoOk } from "@/lib/utils/avisos";
import { semAcento } from "@/lib/utils/lancamento";

export type Filtro = "todas" | "ativas" | "inativas";
type Natureza = "despesa" | "receita";
type ResultadoNome = { erroNome?: string };

const NAO_SALVOU = "Não deu para salvar";

async function enviar(url: string, metodo: string, corpo?: unknown) {
    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: { "Content-Type": "application/json" },
            body: corpo === undefined ? undefined : JSON.stringify(corpo),
        });
        const json = await resposta.json().catch(() => ({}));
        return { ok: resposta.ok, erro: typeof json.error === "string" ? (json.error as string) : undefined };
    } catch {
        return { ok: false, erro: undefined };
    }
}

export function useCategoriasConfig(natureza: Natureza) {
    const { user } = useAuth();
    const { categorias, loading, error, refetch } = useCategorias({
        natureza,
        usuarioId: user?.id,
        incluirInativas: true,
        incluirUso: true,
    });
    // `loading` do useCategorias começa false e volta a true a cada refetch: aqui só vale a primeira carga.
    const [iniciouCarga, setIniciouCarga] = useState(false);
    const [primeiraCargaFeita, setPrimeiraCargaFeita] = useState(false);
    if (loading && !iniciouCarga) setIniciouCarga(true);
    if (!loading && iniciouCarga && !primeiraCargaFeita) setPrimeiraCargaFeita(true);
    const [busca, setBusca] = useState("");
    const [filtro, setFiltro] = useState<Filtro>("todas");
    const [processandoId, setProcessandoId] = useState<number | null>(null);
    // Alterações otimistas por id, até o refetch trazer o valor do servidor.
    const [otimistas, setOtimistas] = useState<Record<number, Partial<Categoria>>>({});

    const lista = useMemo(
        () => categorias.map((c) => ({ ...c, ...otimistas[c.id] })),
        [categorias, otimistas]
    );

    const contagens = useMemo<Record<Filtro, number>>(
        () => ({
            todas: lista.length,
            ativas: lista.filter((c) => c.ativo).length,
            inativas: lista.filter((c) => !c.ativo).length,
        }),
        [lista]
    );

    const visiveis = useMemo(() => {
        const termo = semAcento(busca.trim());
        return lista
            .filter((c) => (filtro === "todas" ? true : filtro === "ativas" ? c.ativo : !c.ativo))
            .filter((c) => semAcento(c.nome).includes(termo))
            .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    }, [lista, busca, filtro]);

    function resultadoDoNome(r: { ok: boolean; erro?: string }): ResultadoNome {
        if (r.erro === "Categoria já existe") return { erroNome: "Já existe uma categoria com esse nome" };
        avisoErro(NAO_SALVOU);
        return {};
    }

    async function criar(d: { natureza: Natureza; nome: string; dreGrupo?: ParteDespesa }): Promise<ResultadoNome> {
        const nome = d.nome.trim();
        if (!nome) return { erroNome: "Informe o nome" };
        const r = await enviar("/api/categoriaApi", "POST", { usuarioId: user?.id, ...d, nome });
        if (!r.ok) return resultadoDoNome(r);
        avisoOk("Categoria adicionada");
        await refetch();
        return {};
    }

    async function renomear(c: Categoria, nome: string): Promise<ResultadoNome> {
        const novo = nome.trim();
        if (!novo) return { erroNome: "Informe o nome" };
        setProcessandoId(c.id);
        const r = await enviar(`/api/categoriaApi/${c.id}`, "PATCH", { nome: novo });
        setProcessandoId(null);
        if (!r.ok) return resultadoDoNome(r);
        avisoOk("Alterações salvas");
        await refetch();
        return {};
    }

    async function alterarOtimista(c: Categoria, mudanca: Partial<Categoria>, aviso: string) {
        setProcessandoId(c.id);
        setOtimistas((atual) => ({ ...atual, [c.id]: mudanca }));
        const r = await enviar(`/api/categoriaApi/${c.id}`, "PATCH", mudanca);
        if (r.ok) {
            avisoOk(aviso);
            await refetch();
        } else {
            avisoErro(NAO_SALVOU);
        }
        setOtimistas((atual) => {
            const resto = { ...atual };
            delete resto[c.id];
            return resto;
        });
        setProcessandoId(null);
    }

    const mudarParte = (c: Categoria, parte: ParteDespesa) =>
        alterarOtimista(c, { dreGrupo: parte }, "Alterações salvas");

    const alternarAtiva = (c: Categoria) =>
        alterarOtimista(c, { ativo: !c.ativo }, `«${c.nome}» ${c.ativo ? "desativada" : "ativada"}`);

    async function excluir(c: Categoria): Promise<boolean> {
        setProcessandoId(c.id);
        const r = await enviar(`/api/categoriaApi/${c.id}`, "DELETE");
        setProcessandoId(null);
        if (!r.ok) {
            avisoErro(r.erro ?? NAO_SALVOU);
            return false;
        }
        avisoOk("Categoria excluída");
        await refetch();
        return true;
    }

    return {
        carregando: !primeiraCargaFeita,
        erroAoCarregar: error !== null,
        tentarDeNovo: () => void refetch(),
        busca,
        setBusca,
        filtro,
        setFiltro,
        contagens,
        visiveis,
        criar,
        renomear,
        mudarParte,
        alternarAtiva,
        excluir,
        processandoId,
    };
}
