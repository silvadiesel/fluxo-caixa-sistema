"use client";

import { useQuery } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/config/queryClient";
import { useAuth } from "@/lib/hooks/useAuth";
import type { InvestimentosResposta, TipoInvestimento } from "@/lib/types/investimento.types";
import { avisoErro, avisoOk } from "@/lib/utils/avisos";
import { consultaInvestimentos } from "@/lib/utils/consultas";

export type DadosInvestimento = { nome: string; tipo: TipoInvestimento; valor: number; data: string };
type Envio = { url: string; metodo: string; corpo?: unknown; ok: string; erro: string };

const BASE = "/api/investimentoApi";
const NADA_SALVO = "Nada foi salvo. Tente de novo.";

/** Investimentos da conta e o liga/desliga da área. Usado pela Tela inicial e pelas Configurações. */
export function useInvestimentos() {
    const { user, isLoading } = useAuth();
    const client = getQueryClient();
    // Sem sessão confirmada o pedido daria 401.
    const opcoes = consultaInvestimentos(isLoading ? undefined : user?.id);
    const consulta = useQuery(opcoes, client);

    // Investimentos não entram em nenhum outro total: só esta consulta fica velha.
    const recarregar = () => client.invalidateQueries({ queryKey: ["investimentos"] });

    async function enviar({ url, metodo, corpo, ok, erro }: Envio): Promise<boolean> {
        try {
            const resposta = await fetch(url, {
                method: metodo,
                headers: { "Content-Type": "application/json" },
                body: corpo === undefined ? undefined : JSON.stringify(corpo),
            });
            if (!resposta.ok) throw new Error(String(resposta.status));
            // O aviso espera a lista nova: antes disso, a tela ainda mostraria o valor antigo.
            await recarregar();
            avisoOk(ok);
            return true;
        } catch {
            avisoErro(erro, { descricao: NADA_SALVO });
            return false;
        }
    }

    /** O interruptor muda na hora; se o servidor recusar, volta ao que era. */
    async function definirAtivo(ativo: boolean): Promise<boolean> {
        // Uma carga em andamento voltaria com o valor de antes do clique e desfaria a mudança na tela.
        await client.cancelQueries({ queryKey: opcoes.queryKey });
        const anterior = client.getQueryData(opcoes.queryKey);
        client.setQueryData(opcoes.queryKey, (atual: InvestimentosResposta | undefined) => atual && { ...atual, ativo });
        try {
            const resposta = await fetch(`${BASE}/ativo`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ativo }),
            });
            if (!resposta.ok) throw new Error(String(resposta.status));
            // Sem cache (a primeira carga falhou), a troca acima não mudou nada: a lista nova traz o estado salvo.
            await recarregar();
            return true;
        } catch {
            client.setQueryData(opcoes.queryKey, anterior);
            avisoErro(ativo ? "Não deu para ligar os investimentos" : "Não deu para desligar os investimentos", { descricao: NADA_SALVO });
            return false;
        }
    }

    return {
        ativo: consulta.data?.ativo ?? false,
        investimentos: consulta.data?.investimentos ?? [],
        carregando: consulta.isPending,
        erro: consulta.isError,
        definirAtivo,
        criar: (dados: DadosInvestimento) =>
            enviar({ url: BASE, metodo: "POST", corpo: dados, ok: "Investimento adicionado", erro: "Não deu para adicionar o investimento" }),
        editar: (id: number, dados: { nome?: string; tipo?: TipoInvestimento }) =>
            enviar({ url: `${BASE}/${id}`, metodo: "PATCH", corpo: dados, ok: "Alterações salvas", erro: "Não deu para salvar o investimento" }),
        excluir: (id: number) =>
            enviar({ url: `${BASE}/${id}`, metodo: "DELETE", ok: "Investimento excluído", erro: "Não deu para excluir o investimento" }),
        anotarValor: (id: number, dados: { valor: number; data: string }) =>
            enviar({ url: `${BASE}/${id}/valores`, metodo: "POST", corpo: dados, ok: "Valor atualizado", erro: "Não deu para atualizar o valor" }),
        corrigirValor: (id: number, valorId: number, dados: { valor?: number; data?: string }) =>
            enviar({ url: `${BASE}/${id}/valores/${valorId}`, metodo: "PATCH", corpo: dados, ok: "Valor corrigido", erro: "Não deu para corrigir o valor" }),
        excluirValor: (id: number, valorId: number) =>
            enviar({ url: `${BASE}/${id}/valores/${valorId}`, metodo: "DELETE", ok: "Valor excluído", erro: "Não deu para excluir o valor" }),
    };
}
