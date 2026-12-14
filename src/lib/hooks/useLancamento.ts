"use client";

import { createContext, useContext } from "react";
import type { ModeloLancamento } from "@/lib/types/dicas.types";
import type { Lancamento, TipoLancamento } from "@/lib/types/lancamento.types";

type LancamentoContexto = {
    abrirNovo(tipo: TipoLancamento, dataInicial?: string, modelo?: ModeloLancamento): void;
    abrirEdicao(l: Lancamento): void;
    versao: number;
};

export const ContextoLancamento = createContext<LancamentoContexto | null>(null);

export function useLancamento() {
    const contexto = useContext(ContextoLancamento);
    if (!contexto) throw new Error("useLancamento must be used inside LancamentoProvider");
    return contexto;
}
