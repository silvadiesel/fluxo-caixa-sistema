"use client";

import { useEffect, useState } from "react";
import dayjs from "dayjs";
import type { ResultadoBusca } from "@/lib/types/busca.types";

const ESPERA_MS = 150;

type Resposta = { termo: string; resultado: ResultadoBusca | null };

/**
 * Busca no servidor 150 ms depois da última tecla e cancela o pedido anterior.
 * Enquanto o novo pedido não volta, mantém o resultado anterior para a lista não piscar;
 * `resultado` null com `carregando` false é falha do pedido.
 */
export function useResultadosBusca(termo: string): { resultado: ResultadoBusca | null; carregando: boolean } {
    const alvo = termo.trim();
    const [hoje] = useState(() => dayjs().format("YYYY-MM-DD"));
    const [resposta, setResposta] = useState<Resposta | null>(null);

    useEffect(() => {
        const controle = new AbortController();
        const espera = setTimeout(async () => {
            try {
                const r = await fetch(`/api/busca?q=${encodeURIComponent(alvo)}&hoje=${hoje}&ano=${hoje.slice(0, 4)}`, {
                    signal: controle.signal,
                });
                if (!r.ok) throw new Error(`GET /api/busca: ${r.status}`);
                const { data } = (await r.json()) as { data: ResultadoBusca };
                if (!controle.signal.aborted) setResposta({ termo: alvo, resultado: data });
            } catch {
                if (!controle.signal.aborted) setResposta({ termo: alvo, resultado: null });
            }
        }, ESPERA_MS);
        return () => {
            clearTimeout(espera);
            controle.abort();
        };
    }, [alvo, hoje]);

    return { resultado: resposta?.resultado ?? null, carregando: resposta?.termo !== alvo };
}
