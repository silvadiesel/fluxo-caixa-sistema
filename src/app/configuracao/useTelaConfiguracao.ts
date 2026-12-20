import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import type { Categoria } from "@/lib/hooks/useCategorias";
import { useInvestimentos } from "@/lib/hooks/useInvestimentos";
import { parteDaDespesa, type ParteDespesa } from "@/lib/types/dre.types";
import { decidirExclusao } from "./textosCategoria";
import { useCategoriasConfig, type MudancaCategoria } from "./useCategoriasConfig";
import { useConfiguracao, type Secao } from "./useConfiguracao";
import { useSenha } from "./useSenha";

export type Natureza = "despesa" | "receita";
export type EdicaoNome = { id: number; nome: string; erro?: string };
export type FormNovaCategoria = {
    natureza: Natureza;
    nome: string;
    parte: ParteDespesa;
    erroNome?: string;
    enviando: boolean;
};
/** Folha "Editar categoria" do celular: rascunho de nome, parte e ativa, salvo junto em "Salvar". */
export type FormEdicaoCategoria = {
    natureza: Natureza;
    categoria: Categoria;
    nome: string;
    parte: ParteDespesa;
    ativo: boolean;
    erroNome?: string;
    enviando: boolean;
};
type Alvo = { natureza: Natureza; categoria: Categoria };
export type Exclusao = Alvo & ReturnType<typeof decidirExclusao>;

export function useTelaConfiguracao() {
    const navegacao = useConfiguracao();
    const despesa = useCategoriasConfig("despesa");
    const receita = useCategoriasConfig("receita");
    const senha = useSenha();
    const { ativo, investimentos: listaInvestimentos, carregando: carregandoInvestimentos, definirAtivo } = useInvestimentos();
    const categorias = { despesa, receita };
    const router = useRouter();
    const { user, logout } = useAuth();

    const [edicao, setEdicao] = useState<EdicaoNome | null>(null);
    const [nova, setNova] = useState<FormNovaCategoria | null>(null);
    const [alvo, setAlvo] = useState<Alvo | null>(null);
    const [folhaEdicao, setFolhaEdicao] = useState<FormEdicaoCategoria | null>(null);
    const [sairAberto, setSairAberto] = useState(false);
    const exclusao: Exclusao | null = alvo && { ...alvo, ...decidirExclusao(alvo.natureza, alvo.categoria) };

    async function salvarEdicao(natureza: Natureza, c: Categoria) {
        if (!edicao) return;
        // Nome igual: fecha sem PATCH, que propagaria o nome a todos os lançamentos à toa.
        if (edicao.nome.trim() === c.nome) return setEdicao(null);
        const { ok, erroNome } = await categorias[natureza].renomear(c, edicao.nome);
        // Só mexe na edição se ela ainda é desta categoria (dá para abrir outra enquanto salva).
        // Falhou: o campo continua aberto com o que foi digitado.
        setEdicao((atual) => (atual?.id !== c.id ? atual : ok ? null : { ...atual, erro: erroNome }));
    }

    async function adicionarNova() {
        if (!nova || nova.enviando) return;
        const { natureza, nome, parte } = nova;
        setNova({ ...nova, enviando: true, erroNome: undefined });
        const { ok, erroNome } = await categorias[natureza].criar(
            natureza === "despesa" ? { natureza, nome, dreGrupo: parte } : { natureza, nome },
        );
        if (ok) setNova(null);
        else setNova((atual) => atual && { ...atual, enviando: false, erroNome });
    }

    async function salvarFolhaEdicao() {
        if (!folhaEdicao || folhaEdicao.enviando) return;
        const { natureza, categoria: c, nome, parte, ativo } = folhaEdicao;
        const mudanca: MudancaCategoria = {};
        if (nome.trim() !== c.nome) mudanca.nome = nome;
        if (natureza === "despesa" && parte !== parteDaDespesa(c.dreGrupo)) mudanca.dreGrupo = parte;
        if (ativo !== c.ativo) mudanca.ativo = ativo;
        if (Object.keys(mudanca).length === 0) {
            setFolhaEdicao(null);
            return;
        }
        setFolhaEdicao({ ...folhaEdicao, enviando: true, erroNome: undefined });
        const { ok, erroNome } = await categorias[natureza].atualizar(c, mudanca);
        // Falhou: a folha continua aberta com o rascunho.
        if (ok) setFolhaEdicao(null);
        else setFolhaEdicao((atual) => atual && { ...atual, enviando: false, erroNome });
    }

    return {
        // No computador, sem seção na URL abre a primeira.
        secao: navegacao.secao ?? "despesa",
        abrirSecao: (s: Secao) => {
            setEdicao(null);
            navegacao.abrir(s);
        },
        // No celular, sem seção na URL fica a lista de seções.
        secaoCelular: navegacao.secao,
        voltarSecao: navegacao.voltar,
        categorias,
        senha,
        investimentos: {
            // Antes da primeira resposta o interruptor não tem estado para mostrar.
            ativo: carregandoInvestimentos ? undefined : ativo,
            quantidade: listaInvestimentos.length,
            definirAtivo: (v: boolean) => void definirAtivo(v),
        },
        edicao,
        editar: (c: Categoria) => setEdicao({ id: c.id, nome: c.nome }),
        mudarNomeEdicao: (nome: string) => setEdicao((atual) => atual && { id: atual.id, nome }),
        cancelarEdicao: () => setEdicao(null),
        salvarEdicao,
        nova,
        abrirNova: (natureza: Natureza) =>
            setNova({ natureza, nome: "", parte: "DESPESA_OPERACIONAL", enviando: false }),
        mudarNova: (mudanca: Partial<Pick<FormNovaCategoria, "natureza" | "nome" | "parte">>) =>
            setNova((atual) => atual && { ...atual, ...mudanca, erroNome: "nome" in mudanca ? undefined : atual.erroNome }),
        fecharNova: () => setNova((atual) => (atual?.enviando ? atual : null)),
        adicionarNova,
        exclusao,
        pedirExclusao: (natureza: Natureza, categoria: Categoria) => setAlvo({ natureza, categoria }),
        mudarExclusaoAberta: (aberta: boolean) => {
            if (!aberta) setAlvo(null);
        },
        confirmarExclusao: () =>
            exclusao?.acao === "excluir" ? categorias[exclusao.natureza].excluir(exclusao.categoria) : Promise.resolve(false),
        desativarDaExclusao: () => {
            if (exclusao?.acao !== "desativar") return;
            void categorias[exclusao.natureza].alternarAtiva(exclusao.categoria);
            setAlvo(null);
        },
        folhaEdicao,
        abrirFolhaEdicao: (natureza: Natureza, c: Categoria) =>
            setFolhaEdicao({ natureza, categoria: c, nome: c.nome, parte: parteDaDespesa(c.dreGrupo), ativo: c.ativo, enviando: false }),
        mudarFolhaEdicao: (mudanca: Partial<Pick<FormEdicaoCategoria, "nome" | "parte" | "ativo">>) =>
            setFolhaEdicao((atual) => atual && { ...atual, ...mudanca, erroNome: "nome" in mudanca ? undefined : atual.erroNome }),
        fecharFolhaEdicao: () => setFolhaEdicao((atual) => (atual?.enviando ? atual : null)),
        salvarFolhaEdicao,
        // A lixeira da folha troca a edição pela folha de exclusão.
        excluirDaFolhaEdicao: () => {
            if (!folhaEdicao || folhaEdicao.enviando) return;
            setAlvo({ natureza: folhaEdicao.natureza, categoria: folhaEdicao.categoria });
            setFolhaEdicao(null);
        },
        pessoa: { nome: user?.nome || "Usuário", email: user?.email ?? "" },
        sairAberto,
        setSairAberto,
        sair: () => {
            logout();
            setSairAberto(false);
            router.push("/login");
        },
    };
}

export type TelaConfiguracao = ReturnType<typeof useTelaConfiguracao>;
