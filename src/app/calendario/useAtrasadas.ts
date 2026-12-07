"use client";

import { useEffect, useState } from "react";
import type { AtrasadasResposta, ContaCalendario } from "@/lib/types/calendario.types";

const POR_VEZ = 20;

/** A lista da folha "Em atraso" da Agenda: só busca com a folha aberta, 20 por vez. */
export function useAtrasadas(hoje: string, versao: number, aberta: boolean) {
    const [limite, setLimite] = useState(POR_VEZ);
    const [recarga, setRecarga] = useState(0);
    const [resposta, setResposta] = useState<{ limite: number; contas: ContaCalendario[]; total: number } | null>(null);
    const [erro, setErro] = useState<number | null>(null);
    const [abertaAntes, setAbertaAntes] = useState(aberta);

    // Cada abertura da folha começa de novo nas 20 primeiras.
    if (aberta !== abertaAntes) {
        setAbertaAntes(aberta);
        if (aberta) {
            setLimite(POR_VEZ);
            setErro(null);
        }
    }

    useEffect(() => {
        if (!aberta) return;
        let ativo = true;
        (async () => {
            try {
                const r = await fetch(`/api/calendario/atrasadas?hoje=${hoje}&limite=${limite}`, { cache: "no-store" });
                if (!r.ok) throw new Error(`GET /api/calendario/atrasadas ${r.status}`);
                const { data } = (await r.json()) as { data: AtrasadasResposta };
                if (!ativo) return;
                setResposta({ limite, contas: data.contas, total: data.total });
                setErro(null);
            } catch {
                if (ativo) setErro(limite);
            }
        })();
        return () => {
            ativo = false;
        };
    }, [hoje, limite, versao, recarga, aberta]);

    // Ao reabrir, as contas que passaram das 20 primeiras saem já, antes de a busca voltar.
    const contas = (resposta?.contas ?? []).slice(0, limite);
    return {
        contas,
        temMais: resposta !== null && contas.length < resposta.total,
        // Ao pedir mais, ou ao recarregar depois de uma baixa, a lista anterior continua na tela; se a busca
        // falhar, vale o erro.
        estado: erro === limite ? "erro" : resposta?.limite === limite ? "pronto" : "carregando",
        verMais: () => setLimite((l) => l + POR_VEZ),
        tentarDeNovo() {
            setErro(null);
            setRecarga((n) => n + 1);
        },
    } as const;
}
