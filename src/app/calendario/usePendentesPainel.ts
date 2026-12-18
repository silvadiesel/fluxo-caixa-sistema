"use client";

import { useEffect, useState } from "react";
import dayjs from "@/lib/config/dayjs.config";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import type { ItemLista, ListaLancamentosResposta } from "@/lib/types/lancamentoLista.types";
import { contaNaTela } from "./calendarioUtils";

export type FiltroPendentes = "todas" | "vencidas" | "proximas" | "futuras";

const POR_PAGINA = 5;

function paramsDoFiltro(filtro: FiltroPendentes, hoje: string): Record<string, string> {
    const depois = (dias: number) => dayjs(hoje).add(dias, "day").format("YYYY-MM-DD");
    if (filtro === "vencidas") return { atrasadas: "1", hoje };
    if (filtro === "proximas") return { dataInicial: hoje, dataFinal: depois(7) };
    if (filtro === "futuras") return { dataInicial: depois(8) };
    return {};
}

const despesaDaLista = ({ id, descricao, categoria, valor, data, observacoes }: ItemLista): ContaCalendario =>
    ({ id, descricao, categoria, valor, data, observacoes, tipo: "despesa", status: "pendente" });

/** Aba "Todas as pendentes": só despesas, como na tela antiga, paginadas no servidor. Só busca com a aba aberta. */
export function usePendentesPainel(hoje: string, versao: number, aberta: boolean) {
    const [filtro, setFiltroAtual] = useState<FiltroPendentes>("todas");
    const [pagina, setPagina] = useState(1);
    const [resposta, setResposta] = useState<{ query: string; itens: ItemLista[]; total: number } | null>(null);
    const [erro, setErro] = useState<string | null>(null);
    const [recarga, setRecarga] = useState(0);

    const query = new URLSearchParams({
        status: "pendente",
        ordem: "antigas",
        pageSize: String(POR_PAGINA),
        page: String(pagina),
        ...paramsDoFiltro(filtro, hoje),
    }).toString();

    useEffect(() => {
        if (!aberta) return;
        let ativo = true;
        (async () => {
            try {
                const r = await fetch(`/api/despesaApi?${query}`, { cache: "no-store" });
                if (!r.ok) throw new Error(`GET /api/despesaApi ${r.status}`);
                const { data, meta } = (await r.json()) as ListaLancamentosResposta;
                if (!ativo) return;
                // Uma baixa pode esvaziar a última página: volta para a que passou a ser a última. Se a baixa
                // cair entre a contagem e a busca da página, a conta ainda diz que a página existe: volta uma.
                if (data.length === 0 && meta.total > 0 && pagina > 1) {
                    setPagina(Math.min(Math.ceil(meta.total / POR_PAGINA), pagina - 1));
                    return;
                }
                setResposta({ query, itens: data, total: meta.total });
                setErro(null);
            } catch {
                if (ativo) setErro(query);
            }
        })();
        return () => {
            ativo = false;
        };
    }, [query, versao, aberta, pagina, recarga]);

    const total = resposta?.total ?? 0;
    const ultimaPagina = Math.max(1, Math.ceil(total / POR_PAGINA));
    const itens = resposta?.itens ?? [];

    return {
        filtro,
        setFiltro(novo: FiltroPendentes) {
            setFiltroAtual(novo);
            setPagina(1);
        },
        pagina,
        contas: itens.map((item) => contaNaTela(despesaDaLista(item), hoje)),
        total,
        inicio: (pagina - 1) * POR_PAGINA + 1,
        fim: Math.min(pagina * POR_PAGINA, total),
        anterior: () => setPagina((p) => Math.max(1, p - 1)),
        proxima: () => setPagina((p) => Math.min(ultimaPagina, p + 1)),
        tentarDeNovo() {
            setErro(null);
            setRecarga((n) => n + 1);
        },
        // Depois de uma baixa ou edição, a mesma página recarrega com a lista anterior na tela, sem piscar;
        // se a recarga falhar, vale o erro.
        estado: erro === query ? "erro" : resposta?.query === query ? "pronto" : "carregando",
    } as const;
}
