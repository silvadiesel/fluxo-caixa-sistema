"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Lancamento, TipoLancamento } from "@/lib/types/lancamento.types";
import { LancamentoModal } from "./LancamentoModal";

type LancamentoContexto = {
    abrirNovo(tipo: TipoLancamento, dataInicial?: string): void;
    abrirEdicao(l: Lancamento): void;
    versao: number;
};

// `chave` muda a cada abertura e recria o formulário: sem ela, reabrir na animação de saída
// herdaria os campos do pedido anterior.
type Pedido = { chave: number; tipo: TipoLancamento; lancamento?: Lancamento; dataInicial?: string };

const Contexto = createContext<LancamentoContexto | null>(null);

export function LancamentoProvider({ children }: { children: ReactNode }) {
    const [pedido, setPedido] = useState<Pedido>({ chave: 0, tipo: "despesa" });
    const [aberto, setAberto] = useState(false);
    const [versao, setVersao] = useState(0);

    const abrirNovo = useCallback((tipo: TipoLancamento, dataInicial?: string) => {
        setPedido((atual) => ({ chave: atual.chave + 1, tipo, dataInicial }));
        setAberto(true);
    }, []);

    const abrirEdicao = useCallback((lancamento: Lancamento) => {
        setPedido((atual) => ({ chave: atual.chave + 1, tipo: lancamento.tipo, lancamento }));
        setAberto(true);
    }, []);

    const valor = useMemo(() => ({ abrirNovo, abrirEdicao, versao }), [abrirNovo, abrirEdicao, versao]);

    return (
        <Contexto.Provider value={valor}>
            {children}
            <LancamentoModal
                key={pedido.chave}
                tipo={pedido.tipo}
                lancamento={pedido.lancamento}
                dataInicial={pedido.dataInicial}
                open={aberto}
                onOpenChange={setAberto}
                onSalvo={() => setVersao((v) => v + 1)}
            />
        </Contexto.Provider>
    );
}

export function useLancamento() {
    const contexto = useContext(Contexto);
    if (!contexto) throw new Error("useLancamento must be used inside LancamentoProvider");
    return contexto;
}
