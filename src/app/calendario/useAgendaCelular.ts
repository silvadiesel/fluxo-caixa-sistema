"use client";

import { useState } from "react";
import { useBusca } from "@/lib/hooks/useBusca";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { centavos } from "@/lib/utils/resumoUtils";
import { totaisDoMes } from "./calendarioUtils";
import type { useCalendario } from "./useCalendario";

type Calendario = ReturnType<typeof useCalendario>;

type FolhaAberta = { tipo: "dia" | "novo"; data: string } | { tipo: "atrasadas" } | null;

/** As folhas da Agenda do celular. A conta aberta, a baixa e a exclusão ficam no `useCalendario`. */
export function useAgendaCelular(tela: Calendario) {
    const [folha, setFolha] = useState<FolhaAberta>(null);
    const { abrir: buscar } = useBusca();
    const fechar = () => setFolha(null);
    const atrasadas = tela.dados?.atrasadas ?? [];

    return {
        folha,
        buscar,
        // Os blocos somam só os dias do mês exibido; a grade também mostra dias do mês vizinho.
        totais: tela.estado === "pronto" && tela.dados ? totaisDoMes(tela.dados.contas, tela.referencia.slice(0, 7)) : null,
        atrasadas,
        valorEmAtraso: centavos(atrasadas.reduce((soma, c) => soma + c.valor, 0)),
        contasDoDiaAberto: folha?.tipo === "dia" ? tela.contasPorDia.get(folha.data) ?? [] : [],
        abrirDia: (data: string) => setFolha({ tipo: "dia", data }),
        abrirAtrasadas: () => setFolha({ tipo: "atrasadas" }),
        lancarNoDia: (data: string) => setFolha({ tipo: "novo", data }),
        mudarFolhaAberta: (aberta: boolean) => { if (!aberta) fechar(); },
        // Uma folha por vez, como em Lançamentos: abrir a conta ou a baixa fecha a do dia.
        abrirConta(conta: ContaCalendario) {
            fechar();
            tela.abrirConta(conta);
        },
        pedirBaixa(conta: ContaCalendario) {
            fechar();
            tela.pedirBaixa(conta);
        },
    };
}
