import { useState } from "react";
import type { DadosInvestimento, useInvestimentos } from "@/lib/hooks/useInvestimentos";
import type { Investimento, TipoInvestimento, ValorAnotado } from "@/lib/types/investimento.types";
import { ordenarValores, totalAtual, valorAtual } from "@/lib/utils/investimentos";
import { formatarValor, lerValor } from "@/lib/utils/lancamento";
import { centavos } from "@/lib/utils/resumoUtils";

type Acoes = Pick<ReturnType<typeof useInvestimentos>, "criar" | "editar" | "excluir" | "corrigirValor" | "excluirValor">;

export type Correcao = { valorId: number; valor: string; erro?: string; enviando: boolean };
export type FormInvestimento = {
    modo: "novo" | "editar";
    /** Só na edição. */
    id?: number;
    nome: string;
    tipo: TipoInvestimento;
    /** Só no novo: o primeiro valor e a data dele. */
    valor: string;
    data: string;
    erroNome?: string;
    erroValor?: string;
    enviando: boolean;
    correcao: Correcao | null;
};
type Mudanca = Partial<Pick<FormInvestimento, "nome" | "tipo" | "valor" | "data">>;

const valorValido = (v: number) => Number.isFinite(v) && v >= 0;

/** Novo, Editar, Excluir investimento e Excluir valor anotado, abertos pelo painel do Guardado. */
export function useFormInvestimento({ investimentos, acoes, hoje }: { investimentos: Investimento[]; acoes: Acoes; hoje: string }) {
    const [form, setForm] = useState<FormInvestimento | null>(null);
    const [exclusaoId, setExclusaoId] = useState<number | null>(null);
    const [exclusaoValorId, setExclusaoValorId] = useState<number | null>(null);

    const achar = (id: number | undefined) => investimentos.find((i) => i.id === id) ?? null;
    const emEdicao = form?.modo === "editar" ? achar(form.id) : null;

    const alvoExclusao = achar(exclusaoId ?? undefined);
    const exclusao = alvoExclusao && {
        investimento: alvoExclusao,
        atual: valorAtual(alvoExclusao),
        quantidade: alvoExclusao.valores.length,
        totalDepois: totalAtual(investimentos.filter((i) => i.id !== alvoExclusao.id)),
    };

    const valores = emEdicao ? ordenarValores(emEdicao.valores) : [];
    const indiceValor = valores.findIndex((v) => v.id === exclusaoValorId);
    const exclusaoValor = emEdicao && indiceValor !== -1 ? {
        investimento: emEdicao,
        valor: valores[indiceValor],
        // Tirar o mais recente faz o anterior virar o valor atual.
        passaA: indiceValor === 0 ? (valores[1] ?? null) : null as ValorAnotado | null,
    } : null;

    async function salvar() {
        if (!form || form.enviando) return;
        const nome = form.nome.trim();
        const erroNome = nome ? undefined : "Informe o nome.";

        if (form.modo === "novo") {
            const valor = lerValor(form.valor);
            const erroValor = valorValido(valor) ? undefined : "Informe quanto tem hoje.";
            if (erroNome || erroValor) return setForm({ ...form, erroNome, erroValor });
            const dados: DadosInvestimento = { nome, tipo: form.tipo, valor: centavos(valor), data: form.data || hoje };
            setForm({ ...form, enviando: true });
            const ok = await acoes.criar(dados);
            return setForm((f) => (ok ? null : f && { ...f, enviando: false }));
        }

        if (erroNome) return setForm({ ...form, erroNome });
        const original = achar(form.id);
        if (!original || form.id === undefined) return setForm(null);
        const mudanca: { nome?: string; tipo?: TipoInvestimento } = {};
        if (nome !== original.nome) mudanca.nome = nome;
        if (form.tipo !== original.tipo) mudanca.tipo = form.tipo;
        if (Object.keys(mudanca).length === 0) return setForm(null);
        setForm({ ...form, enviando: true });
        const ok = await acoes.editar(form.id, mudanca);
        setForm((f) => (ok ? null : f && { ...f, enviando: false }));
    }

    async function salvarCorrecao() {
        const correcao = form?.correcao;
        if (!form || !correcao || correcao.enviando || form.id === undefined) return;
        const valor = lerValor(correcao.valor);
        if (!valorValido(valor)) return setForm({ ...form, correcao: { ...correcao, erro: "Informe o valor." } });
        setForm({ ...form, correcao: { ...correcao, erro: undefined, enviando: true } });
        const ok = await acoes.corrigirValor(form.id, correcao.valorId, { valor: centavos(valor) });
        setForm((f) => f && { ...f, correcao: ok ? null : f.correcao && { ...f.correcao, enviando: false } });
    }

    return {
        form,
        /** Na edição: os valores anotados, do mais recente ao primeiro. */
        valoresEmEdicao: valores,
        abrirNovo: () => setForm({ modo: "novo", nome: "", tipo: "cofrinho", valor: "", data: hoje, enviando: false, correcao: null }),
        abrirEdicao: (id: number) => {
            const inv = achar(id);
            if (inv) setForm({ modo: "editar", id, nome: inv.nome, tipo: inv.tipo, valor: "", data: "", enviando: false, correcao: null });
        },
        mudar: (m: Mudanca) => setForm((f) => f && {
            ...f, ...m,
            erroNome: "nome" in m ? undefined : f.erroNome,
            erroValor: "valor" in m ? undefined : f.erroValor,
        }),
        fechar: () => setForm((f) => (f?.enviando ? f : null)),
        salvar,

        abrirCorrecao: (valorId: number) => {
            const v = valores.find((x) => x.id === valorId);
            if (v) setForm((f) => f && { ...f, correcao: { valorId, valor: formatarValor(v.valor), enviando: false } });
        },
        mudarCorrecao: (valor: string) => setForm((f) => f?.correcao ? { ...f, correcao: { ...f.correcao, valor, erro: undefined } } : f),
        cancelarCorrecao: () => setForm((f) => f && { ...f, correcao: null }),
        salvarCorrecao,

        exclusaoValor,
        pedirExclusaoValor: (valorId: number) => setExclusaoValorId(valorId),
        fecharExclusaoValor: () => setExclusaoValorId(null),
        confirmarExclusaoValor: async () => {
            if (!exclusaoValor) return false;
            return acoes.excluirValor(exclusaoValor.investimento.id, exclusaoValor.valor.id);
        },

        exclusao,
        pedirExclusao: (id: number) => setExclusaoId(id),
        fecharExclusao: () => setExclusaoId(null),
        confirmarExclusao: async () => {
            if (!exclusao) return false;
            const ok = await acoes.excluir(exclusao.investimento.id);
            // Excluído de dentro do Editar: o formulário dele não tem mais o que mostrar.
            if (ok) setForm((f) => (f?.id === exclusao.investimento.id ? null : f));
            return ok;
        },
    };
}
